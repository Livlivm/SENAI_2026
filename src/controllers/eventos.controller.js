const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    const data = req.body;

    data.data_evento = new Date(data.data_evento);

    const item = await prisma.eventos.create({
        data
    });

    res.status(201).json(item);
};

const listar = async (req, res) => {
    const lista = await prisma.eventos.findMany();
    res.status(200).json(lista);
};

const buscar = async (req, res) => {
    const { id } = req.params;

    const item = await prisma.eventos.findUnique({
        where: { id: Number(id) }
    });

    res.status(200).json(item);
};

const atualizar = async (req, res) => {
    const { id } = req.params;
    const dados = req.body;

    const item = await prisma.eventos.update({
        where: { id: Number(id) },
        data: dados
    });

    res.status(200).json(item);
};


// ✅ REGRA 5 IMPLEMENTADA AQUI
const excluir = async (req, res) => {
    const { id } = req.params;

    const evento = await prisma.eventos.findUnique({
        where: { id: Number(id) },
        include: {
            inscricoes: true
        }
    });

    if (!evento) {
        return res.status(404).json({ erro: "Evento não encontrado" });
    }

    // ❌ Evento já aconteceu
    if (new Date(evento.data_evento) < new Date()) {
        return res.status(400).json({
            erro: "Evento já ocorreu e não pode ser excluído"
        });
    }

    // ❌ Tem participantes
    if (evento.inscricoes.length > 0) {
        return res.status(400).json({
            erro: "Evento possui participantes e não pode ser excluído"
        });
    }

    const item = await prisma.eventos.delete({
        where: { id: Number(id) }
    });

    return res.status(200).json(item);
};


// ✅ REGRA 6 IMPLEMENTADA AQUI
const encerrarEvento = async (req, res) => {
    const { id } = req.params;

    const evento = await prisma.eventos.findUnique({
        where: { id: Number(id) }
    });

    if (!evento) {
        return res.status(404).json({ erro: "Evento não encontrado" });
    }

    // 🔄 Marca como encerrado
    await prisma.eventos.update({
        where: { id: Number(id) },
        data: { encerrado: true }
    });

    // 🔄 Cancela lista de espera
    await prisma.inscricoes.updateMany({
        where: {
            eventosId: Number(id),
            status: "LISTA_ESPERA"
        },
        data: {
            status: "CANCELADA"
        }
    });

    return res.status(200).json({
        mensagem: "Evento encerrado e lista de espera cancelada"
    });
};

module.exports = {
    cadastrar,
    listar,
    buscar,
    atualizar,
    excluir,
    encerrarEvento
};