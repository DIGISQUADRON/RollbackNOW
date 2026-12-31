// RollbackNOW - consultas GitHub v1 (somente leitura).
// Registro aditivo: não substitui os endpoints existentes de login, sessão e logout.
using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace RollbackNOW.Features;

public static class GitHubReadEndpoints
{
    // Configuração temporária para integração: token no servidor, nunca no PWA.
    // Antes da produção, substituir por token de instalação do GitHub App,
    // obtido por instalação e associado aos repositórios autorizados ao usuário.
    public static IEndpointRouteBuilder MapGitHubReadEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/github").RequireAuthorization();
        group.MapGet("/repos", ListRepos);
        group.MapGet("/repos/{owner}/{repo}/branches", ListBranches);
        group.MapGet("/repos/{owner}/{repo}/commits", ListCommits);
        group.MapGet("/repos/{owner}/{repo}/workflows", ListWorkflows);
        return app;
    }

    private static readonly Regex Segment = new("^[a-zA-Z0-9_.-]+$", RegexOptions.Compiled);
    private static bool Allowed(string owner, string repo, IConfiguration config)
    {
        if (!Segment.IsMatch(owner) || !Segment.IsMatch(repo)) return false;
        var allowed = config.GetSection("GitHubRead:AllowedRepositories").Get<string[]>() ?? [];
        return allowed.Any(x => string.Equals(x, $"{owner}/{repo}", StringComparison.OrdinalIgnoreCase));
    }

    private static HttpClient Client(IHttpClientFactory factory, IConfiguration config)
    {
        var token = config["GitHubRead:Token"];
        if (string.IsNullOrWhiteSpace(token)) throw new InvalidOperationException("GitHubRead:Token não configurado no servidor.");
        var client = factory.CreateClient();
        client.BaseAddress = new Uri("https://api.github.com/");
        client.DefaultRequestHeaders.UserAgent.ParseAdd("RollbackNOW/1.0");
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
        client.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2026-03-10");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private static async Task<IResult> Fetch(IHttpClientFactory factory, IConfiguration config, string path, Func<JsonElement, object> project)
    {
        try
        {
            using var client = Client(factory, config);
            using var response = await client.GetAsync(path);
            if (response.StatusCode == System.Net.HttpStatusCode.Forbidden) return Results.Problem("Acesso negado pelo GitHub. Confira as permissões do token.", statusCode: 403);
            if (response.StatusCode == System.Net.HttpStatusCode.NotFound) return Results.NotFound(new { error = "Recurso não encontrado ou sem acesso." });
            if (!response.IsSuccessStatusCode) return Results.Problem("Falha ao consultar o GitHub.", statusCode: 502);
            using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            return Results.Ok(project(json.RootElement));
        }
        catch (InvalidOperationException) { return Results.Problem("Integração GitHub não configurada.", statusCode: 503); }
        catch (HttpRequestException) { return Results.Problem("GitHub indisponível.", statusCode: 502); }
        catch (JsonException) { return Results.Problem("Resposta inesperada do GitHub.", statusCode: 502); }
    }

    private static Task<IResult> ListRepos(IHttpClientFactory factory, IConfiguration config)
    {
        var allowed = config.GetSection("GitHubRead:AllowedRepositories").Get<string[]>() ?? [];
        // Só expõe repositórios explicitamente autorizados no backend.
        return Task.FromResult<IResult>(Results.Ok(allowed.Select(x => new { fullName = x }).ToArray()));
    }

    private static Task<IResult> ListBranches(string owner, string repo, IHttpClientFactory factory, IConfiguration config)
    {
        if (!Allowed(owner, repo, config)) return Task.FromResult<IResult>(Results.NotFound());
        return Fetch(factory, config, $"repos/{owner}/{repo}/branches?per_page=50", root => root.EnumerateArray()
            .Select(x => new { name = x.GetProperty("name").GetString(), sha = x.GetProperty("commit").GetProperty("sha").GetString() }).ToArray());
    }

    private static Task<IResult> ListCommits(string owner, string repo, string? sha, IHttpClientFactory factory, IConfiguration config)
    {
        if (!Allowed(owner, repo, config)) return Task.FromResult<IResult>(Results.NotFound());
        if (sha is not null && !Segment.IsMatch(sha)) return Task.FromResult<IResult>(Results.BadRequest(new { error = "Branch inválida." }));
        var query = sha is null ? "" : $"&sha={Uri.EscapeDataString(sha)}";
        return Fetch(factory, config, $"repos/{owner}/{repo}/commits?per_page=30{query}", root => root.EnumerateArray().Select(x => new {
            sha = x.GetProperty("sha").GetString(),
            message = x.GetProperty("commit").GetProperty("message").GetString(),
            author = x.GetProperty("commit").GetProperty("author").GetProperty("name").GetString(),
            date = x.GetProperty("commit").GetProperty("author").GetProperty("date").GetString()
        }).ToArray());
    }

    private static Task<IResult> ListWorkflows(string owner, string repo, IHttpClientFactory factory, IConfiguration config)
    {
        if (!Allowed(owner, repo, config)) return Task.FromResult<IResult>(Results.NotFound());
        return Fetch(factory, config, $"repos/{owner}/{repo}/actions/workflows?per_page=50", root => root.GetProperty("workflows").EnumerateArray()
            .Select(x => new { id = x.GetProperty("id").GetInt64(), name = x.GetProperty("name").GetString(), state = x.GetProperty("state").GetString() }).ToArray());
    }
}
