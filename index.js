import express from "express";
import cookieParser from "cookie-parser";
import session from "express-session";

const host = "0.0.0.0";
const porta = 3000;

var usuario = 
{
    login: "admin",
    senha: "123"
};
var equipes = [];
var jogadores = [];

var server = express();
server.use(session({
    secret: "Minh4Ch4v3S3cr3t4",
    resave: true,
    saveUninitialized: true,
    cookie: 
    {
        maxAge: 1000 * 60 * 30 
    }
}));

server.use(express.urlencoded({
    extended: true
}));

server.use(cookieParser());

server.use((req, res, next) => 
{
    res.locals = res.locals || {};
    res.locals.flash = req.session?.flash;
    if (req.session && req.session.flash)
    {
        delete req.session.flash;
    }
    next();
});

function verificarUsuarioLogado(req, res, next) 
{
    if (req.session.usuarioLogado)
    {
        next();
    }
    else
    {
        res.redirect("/login");
    }
}

function gerarOpcoesEquipes()
{
    var htmlOpcoes = '<option value="" selected disabled>Selecione uma Equipe</option>';
    
    equipes.forEach(function(eqpe)
    {
        htmlOpcoes += '<option value="' + eqpe.nome + '">' + eqpe.nome + '</option>';
    });
    
    return htmlOpcoes;
}

server.get("/login", (requisicao, resposta) =>
{
    var flash = resposta.locals.flash;
    if (requisicao.query && requisicao.query.logout)
    {
        flash = { type: 'success', message: 'Você saiu com sucesso.' };
    }

    var html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
<title>Login</title>
</head>
<body>
<div class="container">
<h1 class="text-center border m-3 p-3 bg-light">Acesse sua conta</h1>`;
    
    if (flash)
    {
        html += `<div class="alert alert-${flash.type} text-center" role="alert">${flash.message}</div>`;
    }

    html += `<form method="POST" action="/login" class="row g-3 m-3 p-3 bg-light">
<div class="col-md-12">
<label for="login" class="form-label">Usuário</label>
<input type="text" class="form-control" id="login" name="login" placeholder="seu usuário" required>
</div>
<div class="col-md-12">
<label for="senha" class="form-label">Senha</label>
<input type="password" class="form-control" id="senha" name="senha" placeholder="sua senha" required>
</div>
<div class="col-12">
<button class="btn btn-primary" type="submit">Entrar</button>
</div>
</form>
</div>
</body>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM" crossorigin="anonymous"></script>
</html>`;

    resposta.send(html);
});

server.post("/login", (requisicao, resposta) =>
{
    var login = requisicao.body.login;
    var senha = requisicao.body.senha;

    if (!login || !senha)
    {
        resposta.send("Informe usuário e senha");
        return;
    }

    if (login === usuario.login && senha === usuario.senha)
    {
        requisicao.session.usuarioLogado = true;
        requisicao.session.usuario = login;
        requisicao.session.flash = { type: 'success', message: 'Login efetuado com sucesso.' };
        resposta.redirect("/");
    }
    else
    {
        requisicao.session.flash = { type: 'danger', message: 'Login ou senha incorretos. Tente novamente.' };
        resposta.redirect("/login");
    }
});

server.get("/logout", (requisicao, resposta) =>
{
    requisicao.session.destroy((erro) =>
    {
        if (erro)
        {
            console.error("Erro ao destruir a sessão:", erro);
        }
        
        resposta.redirect("/login?logout=1");
    });
});

server.get("/", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var ultimoAcesso = requisicao.cookies?.ultimoAcesso;
    var flash = resposta.locals.flash;
    var usuarioSessao = requisicao.session?.usuario || null;
    
    var data = new Date();
    resposta.cookie("ultimoAcesso", data.toLocaleString());

    var html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
<title>Menu do Sistema</title>
</head>
<body>
<nav class="navbar navbar-expand-lg navbar-light bg-light">
<div class="container-fluid">
<a class="navbar-brand" href="#">Menu</a>
<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent">
<span class="navbar-toggler-icon"></span>
</button>
<div class="collapse navbar-collapse" id="navbarSupportedContent">
<ul class="navbar-nav me-auto mb-2 mb-lg-0">
<li class="nav-item"><a class="nav-link active" href="/">Início</a></li>
<li class="nav-item dropdown">
<a class="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown">Cadastros</a>
<ul class="dropdown-menu" aria-labelledby="navbarDropdown">
<li><a class="dropdown-item" href="/cadastroEquipe">Equipes</a></li>
<li><a class="dropdown-item" href="/cadastroJogador">Jogadores</a></li>
</ul>
</li>
<li class="nav-item"><a class="nav-link active" href="/logout">Sair</a></li>
</ul>
</div>
</div>
<div class="container-fluid">
<div class="d-flex">
<div class="p-2"><p>Último acesso: ${ultimoAcesso || "Primeiro acesso"}</p></div>`;
    
    if (usuarioSessao)
    {
        html += `<div class="p-2"><p>Olá, ${usuarioSessao}</p></div>`;
    }

    html += `</div>
</div>
</nav>`;
    
    if (flash)
    {
        html += `<div class="container mt-3"><div class="alert alert-${flash.type} text-center">${flash.message}</div></div>`;
    }

    html += `<div class="container mt-5">
<h2 class="text-center">Bem-vindo ao Sistema de Campeonato de E-Sports (LoL)</h2>
<p class="text-center">Utilize o menu "Cadastros" para gerenciar equipes e jogadores.</p>
</div>
</body>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM" crossorigin="anonymous"></script>
</html>`;
    
    resposta.write(html);
    resposta.end();
});

server.get("/cadastroEquipe", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var flash = resposta.locals.flash;

    resposta.send(`
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
                <title>Cadastro de Equipe</title>
            </head>
            <body>
                <div class="container">
                    <h1 class="text-center border m-3 p-3 bg-light">Cadastro de Equipes</h1>
                    ${flash ? `<div class="alert alert-${flash.type} text-center" role="alert">${flash.message}</div>` : ""}
                    <form method="POST" action="/adicionarEquipe" class="row g-3 m-3 p-3 bg-light">
                        <div class="col-md-12">
                            <label for="nome" class="form-label">Nome da equipe</label>
                            <input type="text" class="form-control" id="nome" name="nome" placeholder="Ex: Galáticos" required>
                        </div>
                        <div class="col-md-12">
                            <label for="capitao" class="form-label">Capitão</label>
                            <input type="text" class="form-control" id="capitao" name="capitao" placeholder="Nome do capitão" required>
                        </div>
                        <div class="col-md-12">
                            <label for="contato" class="form-label">Contato (WhatsApp)</label>
                            <input type="text" class="form-control" id="contato" name="contato" placeholder="(DDD) 9xxxx-xxxx" required>
                        </div>
                        <div class="col-12">
                            <button class="btn btn-primary" type="submit">Cadastrar</button>
                            <a class="btn btn-secondary" href="/">Voltar</a>
                        </div>
                    </form>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM" crossorigin="anonymous"></script>
        </html>
    `);
});

server.post("/adicionarEquipe", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var nome = requisicao.body.nome;
    var capitao = requisicao.body.capitao;
    var contato = requisicao.body.contato;

    if (!nome || !capitao || !contato)
    {
        resposta.send("Informe nome, capitão e contato");
        return;
    }

    equipes.push({
        nome: nome,
        capitao: capitao,
        contato: contato
    });

    requisicao.session.flash = { type: 'success', message: 'Equipe cadastrada com sucesso.' };
    resposta.redirect("/listarEquipes");
});

server.get("/listarEquipes", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var listaEqp = "";
    if (equipes.length > 0)
    {
        listaEqp += '<div class="list-group">';
        equipes.forEach(function(eq)
        {
            listaEqp += `
                <a class="list-group-item list-group-item-action">
                    <div class="d-flex w-100 justify-content-between">
                        <h5 class="mb-1">${eq.nome}</h5>
                    </div>
                    <p class="mb-1">Capitão: ${eq.capitao} — Contato: ${eq.contato}</p>
                </a>
            `;
        });
        listaEqp += '</div>';
    }
    else
    {
        listaEqp = "<p class='text-center'>Ainda não tem equipe cadastrada. Use o botão pra cadastrar :)</p>";
    }

    var saida = `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
                <title>Equipes</title>
            </head>
            <body>
                <div class="container">
                    <h1 class="text-center border m-3 p-3 bg-light">Equipes</h1>
                    ${resposta.locals.flash ? `<div class="alert alert-${resposta.locals.flash.type} text-center" role="alert">${resposta.locals.flash.message}</div>` : ""}
                    <div class="mb-3 text-end">
                        <a class="btn btn-success" href="/cadastroEquipe">+ Nova Equipe</a>
                    </div>
                    ${listaEqp}
                    <div class="text-center mt-4">
                        <a class="btn btn-secondary" href="/">Voltar</a>
                    </div>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" crossorigin="anonymous"></script>
        </html>
    `;

    resposta.send(saida);
});

server.get("/cadastroJogador", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var erro = requisicao.query.erro;
    var nome = requisicao.query.nome;
    var nick = requisicao.query.nickname;
    var pos = requisicao.query.funcao;
    var eloRank = requisicao.query.elo;
    var genr = requisicao.query.genero;
    var eq = requisicao.query.equipe;

    var htmlOpcoes = '<option value="">Selecione</option>';
    equipes.forEach(function(equipe)
    {
        htmlOpcoes += '<option value="' + equipe.nome + '" ' + (eq === equipe.nome ? 'selected' : '') + '>' + equipe.nome + '</option>';
    });

    var conteudo = `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
                <title>Cadastro de Jogador</title>
            </head>
            <body>
                <div class="container">
                    <h1 class="text-center border m-3 p-3 bg-light">Cadastro de Jogadores</h1>
                    <form method="POST" action="/adicionarJogador" class="row g-3 m-3 p-3 bg-light">
                        <div class="col-md-6">
                            <label for="nome" class="form-label">Nome</label>
                            <input type="text" class="form-control" id="nome" name="nome" placeholder="Nome completo" value="${nome ?? ""}" required>
                        </div>`;
    if (erro === "1") conteudo += `<div class="text-danger">Por favor, preencha o nome.</div>`;

    conteudo += `
                        <div class="col-md-6">
                            <label for="nickname" class="form-label">Nick</label>
                            <input type="text" class="form-control" id="nickname" name="nickname" placeholder="Apelido no jogo" value="${nick ?? ""}" required>
                        </div>`;
    if (erro === "2") conteudo += `<div class="text-danger">Por favor, preencha o nickname.</div>`;

    conteudo += `
                        <div class="col-md-4">
                            <label for="funcao" class="form-label">Posição</label>
                            <select class="form-select" id="funcao" name="funcao" required>
                                <option value="">Selecione a posição</option>
                                <option value="top" ${pos === "top" ? "selected" : ""}>Top</option>
                                <option value="jungle" ${pos === "jungle" ? "selected" : ""}>Jungle</option>
                                <option value="mid" ${pos === "mid" ? "selected" : ""}>Mid</option>
                                <option value="atirador" ${pos === "atirador" ? "selected" : ""}>Atirador</option>
                                <option value="suporte" ${pos === "suporte" ? "selected" : ""}>Suporte</option>
                            </select>
                        </div>`;
    if (erro === "3") conteudo += `<div class="text-danger">Selecione a posição.</div>`;

    conteudo += `
                        <div class="col-md-4">
                            <label for="elo" class="form-label">Elo</label>
                            <select class="form-select" id="elo" name="elo" required>
                                <option value="">Selecione o Elo</option>
                                <option value="Bronze" ${eloRank === "Bronze" ? "selected" : ""}>Bronze</option>
                                <option value="Prata" ${eloRank === "Prata" ? "selected" : ""}>Prata</option>
                                <option value="Ouro" ${eloRank === "Ouro" ? "selected" : ""}>Ouro</option>
                                <option value="Platina" ${eloRank === "Platina" ? "selected" : ""}>Platina</option>
                                <option value="Diamante" ${eloRank === "Diamante" ? "selected" : ""}>Diamante</option>
                                <option value="Mestre" ${eloRank === "Mestre" ? "selected" : ""}>Mestre</option>
                                <option value="Grão-Mestre" ${eloRank === "Grão-Mestre" ? "selected" : ""}>Grão-Mestre</option>
                            </select>
                        </div>`;
    if (erro === "4") conteudo += `<div class="text-danger">Selecione o elo.</div>`;

    conteudo += `
                        <div class="col-md-4">
                            <label for="genero" class="form-label">Gênero</label>
                            <select class="form-select" id="genero" name="genero" required>
                                <option value="">Selecione</option>
                                <option value="Masculino" ${genr === "Masculino" ? "selected" : ""}>Masculino</option>
                                <option value="Feminino" ${genr === "Feminino" ? "selected" : ""}>Feminino</option>
                                <option value="Outro" ${genr === "Outro" ? "selected" : ""}>Outro</option>
                            </select>
                        </div>`;
    if (erro === "5") conteudo += `<div class="text-danger">Selecione o gênero.</div>`;

    conteudo += `
                        <div class="col-md-12">
                            <label for="equipe" class="form-label">Equipe</label>
                            <select class="form-select" id="equipe" name="equipe" required>
                                ${htmlOpcoes}
                            </select>
                        </div>`;
    if (erro === "6") conteudo += `<div class="text-danger">Selecione uma equipe.</div>`;
    if (erro === "7") conteudo += `<div class="text-danger">Esta equipe ja tem 5 jogadores!</div>`;

    conteudo += `
                        <div class="col-12">
                            <button class="btn btn-primary" type="submit">Cadastrar</button>
                            <a class="btn btn-secondary" href="/">Voltar</a>
                        </div>
                    </form>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM" crossorigin="anonymous"></script>
        </html>
    `;

    resposta.send(conteudo);
});

server.post("/adicionarJogador", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var nome = requisicao.body.nome;
    var nick = requisicao.body.nickname;
    var pos = requisicao.body.funcao;
    var ranking = requisicao.body.elo;
    var genero = requisicao.body.genero;
    var eqp = requisicao.body.equipe;

    if (!nome || nome.trim() === "")
        return resposta.redirect(`/cadastroJogador?erro=1&nickname=${nick}&funcao=${pos}&elo=${ranking}&genero=${genero}&equipe=${eqp}`);

    if (!nick || nick.trim() === "")
        return resposta.redirect(`/cadastroJogador?erro=2&nome=${nome}&funcao=${pos}&elo=${ranking}&genero=${genero}&equipe=${eqp}`);

    if (!pos)
        return resposta.redirect(`/cadastroJogador?erro=3&nome=${nome}&nickname=${nick}&elo=${ranking}&genero=${genero}&equipe=${eqp}`);

    if (!ranking)
        return resposta.redirect(`/cadastroJogador?erro=4&nome=${nome}&nickname=${nick}&funcao=${pos}&genero=${genero}&equipe=${eqp}`);

    if (!genero)
        return resposta.redirect(`/cadastroJogador?erro=5&nome=${nome}&nickname=${nick}&funcao=${pos}&elo=${ranking}&equipe=${eqp}`);

    if (!eqp)
        return resposta.redirect(`/cadastroJogador?erro=6&nome=${nome}&nickname=${nick}&funcao=${pos}&elo=${ranking}&genero=${genero}`);

    var listaJog = jogadores.filter(function(j)
    {
        return j.equipe === eqp;
    });

    if (listaJog.length >= 5)
        return resposta.redirect(`/cadastroJogador?erro=7&nome=${nome}&nickname=${nick}&funcao=${pos}&elo=${ranking}&genero=${genero}&equipe=${eqp}`);

    jogadores.push({
        nome: nome,
        nickname: nick,
        funcao: pos,
        elo: ranking,
        genero: genero,
        equipe: eqp
    });

    return resposta.redirect("/listarJogadores");
});

server.get("/listarJogadores", verificarUsuarioLogado, (requisicao, resposta) =>
{
    var conteudoTabela = "";
    
    if (jogadores.length > 0)
    {
        var jogadoresPorEquipe = jogadores.reduce(function(acc, jogador)
        {
            if (!acc[jogador.equipe])
            {
                acc[jogador.equipe] = [];
            }
            
            acc[jogador.equipe].push(jogador);
            
            return acc;
        }, {});

        for (var equipe in jogadoresPorEquipe)
        {
            conteudoTabela += `
                <h3 class="mt-4">${equipe}</h3>
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Nick</th>
                            <th>Posição</th>
                            <th>Elo</th>
                            <th>Gênero</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${jogadoresPorEquipe[equipe].map(function(jogador){
                            return `
                            <tr>
                                <td>${jogador.nome}</td>
                                <td>${jogador.nickname}</td>
                                <td>${jogador.funcao}</td>
                                <td>${jogador.elo}</td>
                                <td>${jogador.genero}</td>
                            </tr>
                        `;
                        }).join("")}
                    </tbody>
                </table>
            `;
        }
    }
    else
    {
        conteudoTabela = "<p class='text-center'>Nenhum jogador cadastrado ainda.</p>";
    }

    resposta.send(`
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
                <title>Lista de Jogadores</title>
            </head>
            <body>
                <div class="container">
                    <h1 class="text-center border m-3 p-3 bg-light">Jogadores Cadastrados (Agrupados por Equipe)</h1>
                    ${resposta.locals.flash ? `<div class="alert alert-${resposta.locals.flash.type} text-center" role="alert">${resposta.locals.flash.message}</div>` : ""}
                    ${conteudoTabela}
                    <div class="text-center mt-4">
                        <a class="btn btn-primary" href="/cadastroJogador">Cadastrar Novo Jogador</a>
                        <a class="btn btn-secondary" href="/">Voltar ao Menu</a>
                    </div>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/js/bootstrap.bundle.min.js" integrity="sha384-MrcW6ZMFYlzcLA8Nl+NtUVF0sA7MsXsP1UyJoMp4YLEuNSfAP+JcXn/tWtIaxVXM" crossorigin="anonymous"></script>
        </html>
    `);
});

server.listen(porta, host, () =>
{
    console.log(`Servidor rodando em http://${host}:${porta}`);
});