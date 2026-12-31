using System.Net.Http.Json;
// RollbackNOW - Minimal API: login GitHub App, sessão e consulta de identidade.
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using RollbackNOW.Features;
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
var frontEnd = config["App:FrontendUrl"]?.TrimEnd('/')
    ?? throw new InvalidOperationException("Configure App:FrontendUrl.");
var frontEndPage = config["App:FrontendPage"]?.TrimEnd('/')
    ?? throw new InvalidOperationException("Configure App:FrontendPage.");
var clientId = config["GitHub:ClientId"]
    ?? throw new InvalidOperationException("Configure GitHub:ClientId.");
var clientSecret = config["GitHub:ClientSecret"]
    ?? throw new InvalidOperationException("Configure GitHub:ClientSecret via user-secrets.");
var callbackUrl = config["GitHub:CallbackUrl"]
    ?? throw new InvalidOperationException("Configure GitHub:CallbackUrl.");

builder.Services.AddHttpClient("github", client => {
    client.DefaultRequestHeaders.UserAgent.ParseAdd("RollbackNOW/1.0");
    client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
});
builder.Services.AddCors(options => options.AddPolicy("pwa", policy =>
    policy.WithOrigins(frontEnd).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options => {
        options.Cookie.Name = "rollbacknow.session";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        // GitHub Pages e API estarão em sites diferentes.
        options.Cookie.SameSite = SameSiteMode.None;
        options.ExpireTimeSpan = TimeSpan.FromHours(2);
        options.SlidingExpiration = false;
        options.Events.OnRedirectToLogin = context => {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = context => {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.UseForwardedHeaders(new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
});

app.UseHttpsRedirection();
app.UseCors("pwa");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

// Inicia autorização e guarda um state aleatório em cookie HttpOnly temporário.
app.MapGet("/auth/github", (HttpContext context) => {
    var state = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    context.Response.Cookies.Append("rollbacknow.oauth_state", state, new CookieOptions {
        HttpOnly = true, Secure = true, SameSite = SameSiteMode.Lax,
        MaxAge = TimeSpan.FromMinutes(10), Path = "/auth/github"
    });
    var url = "https://github.com/login/oauth/authorize?client_id=" + Uri.EscapeDataString(clientId)
        + "&redirect_uri=" + Uri.EscapeDataString(callbackUrl)
        + "&state=" + Uri.EscapeDataString(state);
    return Results.Redirect(url);
});

// GitHub devolve code + state; o segredo e o token nunca vão para o navegador.
app.MapGet("/auth/github/callback", async (HttpContext context, IHttpClientFactory factory,
    string? code, string? state) => {
    var savedState = context.Request.Cookies["rollbacknow.oauth_state"];
    context.Response.Cookies.Delete("rollbacknow.oauth_state", new CookieOptions { Path = "/auth/github" });
    if (string.IsNullOrWhiteSpace(code) || string.IsNullOrWhiteSpace(state) ||
        string.IsNullOrWhiteSpace(savedState) ||
        !CryptographicOperations.FixedTimeEquals(
            System.Text.Encoding.UTF8.GetBytes(state), System.Text.Encoding.UTF8.GetBytes(savedState)))
        return Results.BadRequest("Autorização inválida ou expirada.");

    var http = factory.CreateClient("github");
    using var tokenRequest = new HttpRequestMessage(HttpMethod.Post, "https://github.com/login/oauth/access_token") {
        Content = JsonContent.Create(new { client_id = clientId, client_secret = clientSecret, code, redirect_uri = callbackUrl })
    };
    tokenRequest.Headers.Accept.Clear();
    tokenRequest.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    using var tokenResponse = await http.SendAsync(tokenRequest);
    if (!tokenResponse.IsSuccessStatusCode) return Results.Problem("Falha na autorização GitHub.", statusCode: 502);
    using var tokenJson = await JsonDocument.ParseAsync(await tokenResponse.Content.ReadAsStreamAsync());
    if (!tokenJson.RootElement.TryGetProperty("access_token", out var tokenProperty))
        return Results.BadRequest("O GitHub não concedeu acesso.");
    var token = tokenProperty.GetString();
    if (string.IsNullOrWhiteSpace(token)) return Results.BadRequest("Token inválido.");

    using var userRequest = new HttpRequestMessage(HttpMethod.Get, "https://api.github.com/user");
    userRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
    using var userResponse = await http.SendAsync(userRequest);
    if (!userResponse.IsSuccessStatusCode) return Results.Problem("Não foi possível identificar o usuário.", statusCode: 502);
    using var userJson = await JsonDocument.ParseAsync(await userResponse.Content.ReadAsStreamAsync());
    var id = userJson.RootElement.GetProperty("id").GetInt64().ToString();
    var login = userJson.RootElement.GetProperty("login").GetString() ?? "";
    var claims = new[] { new Claim(ClaimTypes.NameIdentifier, id), new Claim(ClaimTypes.Name, login) };
    await context.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme,
        new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme)));
    return Results.Redirect(frontEndPage + "/main.html");
});

// Apenas identidade autenticada; NÃO concede autorização para rollback.
app.MapGet("/api/me", (ClaimsPrincipal user) => Results.Ok(new {
    id = user.FindFirstValue(ClaimTypes.NameIdentifier),
    login = user.Identity?.Name
})).RequireAuthorization();

// Proteção de origem para operação com cookie de sessão cross-site.
app.MapPost("/auth/logout", async (HttpContext context) => {
    if (context.Request.Headers.Origin.ToString() != frontEnd) return Results.StatusCode(403);
    await context.SignOutAsync();
    return Results.NoContent();
}).RequireAuthorization();

// Os endpoints de repositórios e rollback exigirão autorização específica e auditoria.
app.MapGitHubReadEndpoints();
app.Run();
