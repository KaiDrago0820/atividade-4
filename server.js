const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: "segredo123",
    resave: false,
    saveUninitialized: false,
}));

let produtos = [];

app.get('/', (req, res) => {
    res.send(`
        <h2>Login</h2>
        <form method="POST" action="/login">
            <label>Nome do usuário:</label><br>
            <input type="text" name="usuario" required><br><br>
            <button type="submit">Entrar</button>
        </form>
    `);
});

app.post('/login', (req, res) => {
    const { usuario } = req.body;

    if (!usuario) {
        return res.send("Usuário inválido");
    }

    req.session.usuario = usuario;

    res.cookie("ultimoAcesso", new Date().toLocaleString());

    res.redirect('/cadastro');
});

app.get('/cadastro', (req, res) => {

    if (!req.session.usuario) {
        return res.send(`
            <h2>Você precisa fazer login!</h2>
            <a href="/">Ir para login</a>
        `);
    }

    const ultimoAcesso = req.cookies.ultimoAcesso || "Nenhum acesso anterior";

    let tabela =
        produtos.length > 0
            ? `
            <h3>Produtos cadastrados:</h3>
            <table border="1" cellpadding="5">
                <tr>
                    <th>Código</th>
                    <th>Descrição</th>
                    <th>Preço custo</th>
                    <th>Preço venda</th>
                    <th>Validade</th>
                    <th>Estoque</th>
                    <th>Fabricante</th>
                </tr>
                ${produtos
                    .map(
                        p => `
                    <tr>
                        <td>${p.codigo}</td>
                        <td>${p.descricao}</td>
                        <td>${p.custo}</td>
                        <td>${p.venda}</td>
                        <td>${p.validade}</td>
                        <td>${p.estoque}</td>
                        <td>${p.fabricante}</td>
                    </tr>
                `
                    )
                    .join("")}
            </table>
        `
            : "<p>Nenhum produto cadastrado ainda.</p>";

    res.send(`
        <h2>Bem-vindo, ${req.session.usuario}</h2>
        <p><b>Último acesso:</b> ${ultimoAcesso}</p>

        <h3>Cadastro de Produto</h3>
        <form method="POST" action="/cadastro">
            <input type="text" name="codigo" placeholder="Código de barras" required><br><br>
            <input type="text" name="descricao" placeholder="Descrição" required><br><br>
            <input type="number" step="0.01" name="custo" placeholder="Preço de custo" required><br><br>
            <input type="number" step="0.01" name="venda" placeholder="Preço de venda" required><br><br>
            <input type="date" name="validade" required><br><br>
            <input type="number" name="estoque" placeholder="Quantidade em estoque" required><br><br>
            <input type="text" name="fabricante" placeholder="Fabricante" required><br><br>

            <button type="submit">Cadastrar</button>
        </form>

        <hr>
        ${tabela}
    `);
});

app.post('/cadastro', (req, res) => {

    if (!req.session.usuario) {
        return res.send("Você não está logado!");
    }

    const novoProduto = {
        codigo: req.body.codigo,
        descricao: req.body.descricao,
        custo: req.body.custo,
        venda: req.body.venda,
        validade: req.body.validade,
        estoque: req.body.estoque,
        fabricante: req.body.fabricante,
    };

    produtos.push(novoProduto);

    res.cookie("ultimoAcesso", new Date().toLocaleString());

    res.redirect('/cadastro');
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.send(`
        <h2>Logout realizado!</h2>
        <a href="/">Fazer login novamente</a>
    `);
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));
