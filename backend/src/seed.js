/**
 * Dados de exemplo para desenvolvimento. Pode rodar quantas vezes quiser:
 * os ids são fixos, então cada execução atualiza as mesmas linhas.
 *
 *   node src/seed.js             cria ou restaura os dados de exemplo
 *   node src/seed.js --if-empty  só roda se ainda não houver nenhum usuário
 *
 * A senha é pública. Por isso o script se recusa a rodar fora de desenvolvimento.
 */
import "./config/env.js";
import bcrypt from "bcryptjs";
import pool from "./config/database.js";

const PASSWORD = "hermes1234";

const seedId = (group, n) =>
  `00000000-0000-4000-8000-${String(group).padStart(4, "0")}${String(n).padStart(8, "0")}`;

const ADMIN_ID = seedId(1, 1);
const ALUNO_ID = seedId(1, 2);

const USERS = [
  { id: ADMIN_ID, name: "Admin Demo", email: "admin.demo@usp.br", role: "ADMIN" },
  { id: ALUNO_ID, name: "Aluno Demo", email: "aluno.demo@usp.br", role: "USER" },
];

// Os tipos são os que o front reconhece (frontend/src/types/tag.ts).
const TAGS = [
  { name: "USPCodeLab", type: "entidade" },
  { name: "Sistemas de Informação", type: "curso" },
  { name: "Vôlei", type: "esporte" },
  { name: "Festas", type: "outro" },
  { name: "Matrícula", type: "estudos" },
  { name: "Biblioteca", type: "campus" },
  { name: "Auxílios", type: "apoios" },
  { name: "Estágio", type: "carreira" },
];

const FOLLOWED_TAGS = ["USPCodeLab", "Vôlei"];

// Menos de 200 caracteres (limite da API) e sem depender de internet.
const banner = (color) =>
  `data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%209%22%3E%3Crect%20width=%2216%22%20height=%229%22%20fill=%22%23${color}%22/%3E%3C/svg%3E`;

// "days" é relativo a hoje, para sempre haver eventos passados e futuros.
const EVENTS = [
  {
    title: "Workshop de Node.js",
    body: "Uma introdução prática a **Node.js** e Express.\n\n- Traga seu notebook\n- Não precisa de experiência",
    local: "Laboratório 3",
    days: 2,
    hours: 3,
    color: "373358",
    tags: ["USPCodeLab", "Sistemas de Informação"],
  },
  {
    title: "Treino aberto de vôlei",
    body: "Treino aberto para quem quer conhecer o time. Todos os níveis são bem-vindos.",
    local: "Ginásio",
    days: 5,
    hours: 2,
    color: "2A7F7F",
    tags: ["Vôlei"],
  },
  {
    title: "Festa de integração",
    body: "Festa de boas-vindas para calouros e veteranos, organizada pelas entidades do campus.",
    local: "Vão central",
    days: 12,
    hours: 6,
    color: "8A3B5C",
    tags: ["Festas"],
  },
  {
    title: "Palestra: carreira em dados",
    body: "Ex-alunos contam como começaram na área de dados. Evento já encerrado.",
    local: "Auditório Central",
    days: -7,
    hours: 2,
    color: "4A5A8A",
    tags: ["Sistemas de Informação"],
  },
];

const INFOS = [
  {
    title: "Como funciona a matrícula",
    body: "A matrícula é feita pelo **Júpiter**, em períodos de interação. Este é um texto de exemplo.",
    icon_name: "book",
    tags: ["Matrícula"],
  },
  {
    title: "Empréstimo de livros",
    body: "Leve a carteirinha da USP para emprestar livros na biblioteca. Este é um texto de exemplo.",
    icon_name: "books",
    tags: ["Biblioteca"],
  },
  {
    title: "Auxílios estudantis",
    body: "Resumo dos auxílios disponíveis para estudantes. Este é um texto de exemplo.",
    icon_name: "pig-money",
    tags: ["Auxílios"],
  },
  {
    title: "Documentos para estágio",
    body: "O que você precisa para assinar um contrato de estágio. Este é um texto de exemplo.",
    icon_name: "briefcase",
    tags: ["Estágio"],
  },
];

function eventDates({ days, hours }) {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + days);
  start.setUTCHours(17, 0, 0, 0); // 14h em Brasília
  const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
  return { data_inicio: start.toISOString(), data_fim: end.toISOString() };
}

async function saveContent(client, content, tagIds) {
  await client.query(
    `INSERT INTO tb_content
       (id, title, body, type, local, data_inicio, data_fim, img_banner, icon_name, autor_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title, body = EXCLUDED.body, local = EXCLUDED.local,
       data_inicio = EXCLUDED.data_inicio, data_fim = EXCLUDED.data_fim,
       img_banner = EXCLUDED.img_banner, icon_name = EXCLUDED.icon_name`,
    [
      content.id, content.title, content.body, content.type, content.local,
      content.data_inicio, content.data_fim, content.img_banner, content.icon_name, ADMIN_ID,
    ]
  );

  await client.query("DELETE FROM tb_content_tag WHERE content_id = $1", [content.id]);
  for (const tag of content.tags) {
    await client.query(
      "INSERT INTO tb_content_tag (content_id, tag_id) VALUES ($1, $2)",
      [content.id, tagIds.get(tag)]
    );
  }
}

async function seed(client) {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  for (const user of USERS) {
    await client.query(
      `INSERT INTO tb_user (id, name, email, password, role, is_verified)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name, email = EXCLUDED.email, password = EXCLUDED.password,
         role = EXCLUDED.role, is_verified = TRUE`,
      [user.id, user.name, user.email, passwordHash, user.role]
    );
  }

  // O nome é único: se a tag já existir com outro id, usamos a que está lá.
  const tagIds = new Map();
  for (const [index, tag] of TAGS.entries()) {
    const { rows } = await client.query(
      `INSERT INTO tb_tag (id, name, type)
       VALUES ($1, $2, $3)
       ON CONFLICT (name) DO UPDATE SET type = EXCLUDED.type, active = TRUE
       RETURNING id`,
      [seedId(2, index + 1), tag.name, tag.type]
    );
    tagIds.set(tag.name, rows[0].id);
  }

  for (const tag of FOLLOWED_TAGS) {
    await client.query(
      "INSERT INTO tb_user_tag (user_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [ALUNO_ID, tagIds.get(tag)]
    );
  }

  for (const [index, event] of EVENTS.entries()) {
    await saveContent(client, {
      ...event,
      ...eventDates(event),
      id: seedId(3, index + 1),
      type: "event",
      img_banner: banner(event.color),
    }, tagIds);
  }

  for (const [index, info] of INFOS.entries()) {
    await saveContent(client, { ...info, id: seedId(4, index + 1), type: "info" }, tagIds);
  }
}

async function main() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("O seed só roda com NODE_ENV=development.");
  }

  const client = await pool.connect();
  try {
    if (process.argv.includes("--if-empty")) {
      const { rowCount } = await client.query("SELECT 1 FROM tb_user LIMIT 1");
      if (rowCount > 0) {
        console.log("Seed: o banco já tem usuários, nada a fazer.");
        return;
      }
    }

    await client.query("BEGIN");
    await seed(client);
    await client.query("COMMIT");
    console.log(`Seed: pronto. Entre com ${USERS.map((u) => u.email).join(" ou ")} (senha: ${PASSWORD}).`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

main()
  .catch((err) => {
    console.error("Erro no seed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
