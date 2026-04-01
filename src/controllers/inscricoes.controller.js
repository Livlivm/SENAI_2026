const prisma = require("../data/prisma");
const { limiteInscricoes, inscricaoDuplicada } = require("../services/incricoes.services");

const cadastrar = async (req, res) => {
    try {
        const data = req.body;

        const evento = await prisma.eventos.findUnique({
            where: { id: Number(data.eventosId) }
        });

        if (!evento) {
            return res.status(404).json({ erro: "Evento não encontrado" });
        }

        if (evento.encerrado === true) {
            return res.status(400).json({
                erro: "Evento já encerrado"
            });
        }

        await inscricaoDuplicada(data.usuariosId, data.eventosId);

        const status = await limiteInscricoes(data.eventosId);

        if (status != "") data.status = status;

        const item = await prisma.inscricoes.create({
            data
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json(error.toString());
    }
};

const listar = async (req, res) => {
    const lista = await prisma.inscricoes.findMany();
    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.inscricoes.findUnique({
        where: { id: Number(id) }
    });

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const dados = req.body;

    const item = await prisma.inscricoes.update({
        where: { id: Number(id) },
        data: dados
    });

    res.status(200).json(item);
};

const excluir = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.inscricoes.delete({
        where: { id: Number(id) }
    });

    res.status(200).json(item);
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir
};