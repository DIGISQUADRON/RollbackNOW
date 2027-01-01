<div align="center">

<img src="pwa/images/logo.png" alt="Logotipo do RollbackNOW" width="240" />

# RollbackNOW

### Quando cada segundo importa, recuperar o controle faz toda a diferença.

**Gestão de incidentes • Visibilidade de versões • Recuperação com responsabilidade**

[🌐 Acessar o aplicativo](https://DIGISQUADRON.github.io/RollbackNOW/) · [💻 Repositório](https://github.com/DIGISQUADRON/RollbackNOW)

</div>

---

## 🚨 Por que o RollbackNOW existe?

Um deploy pode representar meses de trabalho, expectativa e evolução. Mas, quando uma nova versão apresenta uma falha crítica, o que importa é agir com rapidez, clareza e segurança.

O **RollbackNOW** nasce dessa necessidade: oferecer uma experiência simples e objetiva para **gestores, gerentes e líderes de tecnologia** acompanharem informações de seus projetos e, na evolução da solução, conduzirem processos de rollback em situações emergenciais.

**A ideia é simples: menos incerteza na hora da crise, mais controle na tomada de decisão.**

## 🎯 Para quem é

- **Gestores de TI** que precisam de visibilidade sobre versões e entregas.
- **Gerentes de projetos e operações** que coordenam respostas a incidentes.
- **Líderes técnicos e de engenharia** que precisam avaliar rapidamente o histórico de mudanças.
- **Equipes de suporte e operações** que atuam em conjunto na recuperação de serviços.

## ✨ Visão do produto

- 🔐 **Autenticação com GitHub:** acesso pelo fluxo oficial de autorização.
- 📂 **Repositórios e branches:** navegação pelos projetos autorizados.
- 🕒 **Histórico de commits:** apoio à identificação de versões anteriores.
- ⚙️ **Integração com GitHub Actions:** base para acompanhar fluxos de entrega.
- 🌗 **Interface adaptável:** temas claro e escuro.
- 📱 **Experiência PWA:** interface web preparada para diferentes dispositivos.
- ↩️ **Rollback assistido (planejado):** seleção de versão, prévia, confirmação, autorização e auditoria antes de qualquer ação em produção.

> **Nota de transparência:** a consulta de repositórios, branches e commits está em evolução. A execução de rollback ainda não deve ser considerada uma funcionalidade operacional ou validada para produção.

## 🧩 Arquitetura

| Camada | Tecnologia | Papel |
| --- | --- | --- |
| Front-end | HTML, CSS e JavaScript (PWA) | Interface de autenticação e painel |
| Backend | ASP.NET Core Minimal APIs | Sessão, autorização e integração |
| Identidade | GitHub App / OAuth | Login e consentimento |
| Integração | GitHub REST API | Consulta de repositórios e histórico |
| Publicação web | GitHub Pages + GitHub Actions | Entrega do PWA |

Estrutura principal do repositório:

```text
RollbackNOW/
├── pwa/          # Interface web e service worker
├── api/          # Backend ASP.NET Core
└── README.md     # Apresentação do projeto
```

## 🛡️ Segurança em primeiro lugar

O objetivo não é apenas voltar uma versão, mas fazê-lo com responsabilidade. Operações futuras de rollback deverão exigir permissões adequadas, confirmação explícita e registro de auditoria. Segredos e tokens devem permanecer exclusivamente no backend.

## 🗺️ Caminho até a versão 1

1. **Fundação:** autenticação, sessão, logout e publicação do PWA.
2. **Visibilidade:** repositórios, branches, commits e informações de execução.
3. **Operação segura:** prévia, autorização, confirmação e trilha de auditoria para rollback.

## 👥 Autoria e colaboração

**Idealização e autoria:** **Ruy Moraes**  
**Coparticipação e desenvolvimento:** **Leandro de Agostini**

Uma iniciativa construída em colaboração, unindo visão de produto, experiência técnica e a vontade de tornar momentos críticos mais administráveis.

---

<div align="center">

### RollbackNOW

**Porque uma falha no deploy não precisa se transformar em perda de controle.**

*Feito para quem precisa decidir com confiança quando o tempo é decisivo.*

</div>
