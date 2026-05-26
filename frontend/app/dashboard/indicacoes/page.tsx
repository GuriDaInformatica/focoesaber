"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, CheckCircle2, XCircle } from "lucide-react";
import { API_URL } from "@/lib/api";

type Indicacao = {
  id_indicacao: number;
  id_aluno: number;
  id_professor: number;
  status_aprovacao: string;
  observacao?: string;
};

type Usuario = {
  id_usuario: number;
  nome: string;
  tipo_usuario: string;
};
type Inscricao = {
  id_inscricao: number;
  id_indicacao: number;
  id_aluno: number;
  id_atividade: number;
  status_inscricao: string;
};
type Aluno = {
  id_aluno: number;
  nome: string;
};
type Professor = {
  id_usuario: number;
  nome: string;
  tipo_usuario: string;
};

export default function IndicacoesPage() {
  const [indicacoes, setIndicacoes] = useState<Indicacao[]>([]);
  const [loading, setLoading] = useState(true);

  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);

  const [idResponsavel, setIdResponsavel] = useState("");
  const [nomeResponsavel, setNomeResponsavel] = useState("");
  const [responsaveis, setResponsaveis] = useState<Usuario[]>([]);
  const [buscandoResponsavel, setBuscandoResponsavel] = useState(false);

  const [inscricoes, setInscricoes] = useState<Inscricao[]>([]);

  const router = useRouter();

  function getHeaders() {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
    };
  }

  async function carregarIndicacoes() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const headers = getHeaders();

      const [resIndicacoes, resInscricoes, resAlunos, resUsuarios] = await Promise.all([
        fetch(`${API_URL}/indicacoes/`, { headers }),
        fetch(`${API_URL}/inscricoes/`, { headers }),
        fetch(`${API_URL}/alunos/`, { headers }),
        fetch(`${API_URL}/usuarios/`, { headers }),
      ]);

      if (!resIndicacoes.ok) {
        console.error("Erro indicações:", await resIndicacoes.text());
        return;
      }

      const dataIndicacoes = await resIndicacoes.json();
      setIndicacoes(dataIndicacoes);

      const dataAlunos = await resAlunos.json();
      setAlunos(dataAlunos);
      const dataUsuarios = await resUsuarios.json();
      setProfessores(dataUsuarios);



      if (resInscricoes.ok) {
        const dataInscricoes = await resInscricoes.json();
        setInscricoes(dataInscricoes);
      } else {
        setInscricoes([]);
      }
    } catch (error) {
      console.error("Erro ao carregar indicações:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarIndicacoes();
  }, []);

  function getNomeAluno(idAluno: number) {
    const aluno = alunos.find(
      (a: any) => a.id_aluno === idAluno
    );

    return aluno ? aluno.nome : idAluno;
  }

  function getNomeProfessor(idProfessor: number) {
    const professor = professores.find(
      (p: any) => p.id_usuario === idProfessor
    );

    return professor ? professor.nome : idProfessor;
  }

  async function buscarResponsavelPorNome(nome: string) {
    if (!nome.trim()) {
      setResponsaveis([]);
      setIdResponsavel("");
      return;
    }

    setBuscandoResponsavel(true);

    try {
      const response = await fetch(
        `${API_URL}/usuarios/buscar/${encodeURIComponent(nome)}`,
        {
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        setResponsaveis([]);
        return;
      }

      const data = await response.json();

      const somenteResponsaveis = data.filter(
        (usuario: Usuario) => usuario.tipo_usuario === "responsavel"
      );

      setResponsaveis(somenteResponsaveis);
    } catch (error) {
      console.error("Erro ao buscar responsável:", error);
      setResponsaveis([]);
    } finally {
      setBuscandoResponsavel(false);
    }
  }
  async function aprovarIndicacao(id_indicacao: number) {
    if (!idResponsavel) {
      alert("Selecione um responsável pelo nome antes de aprovar a indicação.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/indicacoes/${id_indicacao}/aprovar`,
        {
          method: "PUT",
          headers: {
            ...getHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_responsavel: Number(idResponsavel),
            observacao: "Aprovado pelo responsável",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Erro ao aprovar indicação");
        return;
      }

      alert("Indicação aprovada com sucesso!");
      carregarIndicacoes();
    } catch (error) {
      console.error("Erro ao aprovar indicação:", error);
      alert("Não foi possível conectar ao backend.");
    }
  }

  async function recusarIndicacao(id_indicacao: number) {
    if (!idResponsavel) {
      alert("Selecione um responsável pelo nome antes de recusar a indicação.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/indicacoes/${id_indicacao}/recusar`,
        {
          method: "PUT",
          headers: {
            ...getHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_responsavel: Number(idResponsavel),
            observacao: "Recusado pelo responsável",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Erro ao recusar indicação");
        return;
      }

      alert("Indicação recusada com sucesso!");
      carregarIndicacoes();
    } catch (error) {
      console.error("Erro ao recusar indicação:", error);
      alert("Não foi possível conectar ao backend.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8 text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              onClick={() => router.push("/dashboard")}
              className="mb-4 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors duration-200 group"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Voltar ao dashboard
            </button>

            <h1 className="text-3xl font-bold tracking-tight">Indicações</h1>
            <p className="mt-1 text-slate-600">
              Visualize e gerencie as indicações registradas no sistema.
            </p>
          </div>

          <button
            onClick={() => router.push("/dashboard/indicacoes/nova")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 font-medium text-white shadow-sm transition-all duration-200 hover:bg-green-600 hover:shadow-lg active:scale-95"
          >
            <Plus size={18} />
            Nova indicação
          </button>
        </header>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Buscar responsável pelo nome
          </label>

          <input
            type="text"
            value={nomeResponsavel}
            onChange={(e) => {
              const valor = e.target.value;
              setNomeResponsavel(valor);
              setIdResponsavel("");
              buscarResponsavelPorNome(valor);
            }}
            placeholder="Digite o nome do responsável"
            className="max-w-sm w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 hover:border-slate-400"
          />

          {buscandoResponsavel && (
            <p className="mt-2 text-sm text-slate-500">Buscando responsável...</p>
          )}

          {!buscandoResponsavel &&
            nomeResponsavel.trim() !== "" &&
            responsaveis.length > 0 && (
              <div className="mt-3 max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm animate-in fade-in-0 zoom-in-95 duration-200">
                {responsaveis.map((responsavel) => (
                  <button
                    key={responsavel.id_usuario}
                    type="button"
                    onClick={() => {
                      setIdResponsavel(String(responsavel.id_usuario));
                      setNomeResponsavel(responsavel.nome);
                      setResponsaveis([]);
                    }}
                    className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-green-50 hover:text-green-700 transition-colors duration-150"
                  >
                    {responsavel.nome}
                  </button>
                ))}
              </div>
            )}

          {!buscandoResponsavel &&
            nomeResponsavel.trim() !== "" &&
            responsaveis.length === 0 && 
            !idResponsavel &&(
              <p className="mt-2 text-sm text-red-500">
                Nenhum responsável encontrado.
              </p>
            )}

          {idResponsavel && (
            <p className="mt-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg font-medium">
              ✓ Responsável selecionado: {nomeResponsavel}
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-6">
              <p className="text-slate-600">Carregando indicações...</p>
            </div>
          ) : indicacoes.length === 0 ? (
            <div className="p-6">
              <p className="text-slate-600">Nenhuma indicação encontrada.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="bg-slate-50 text-sm text-slate-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 font-semibold">Aluno</th>
                    <th className="px-6 py-4 font-semibold">Professor</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Observação</th>
                    <th className="px-6 py-4 font-semibold">Ações</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 text-sm">
                  {indicacoes.map((indicacao) => (
                    <tr key={indicacao.id_indicacao} className="hover:bg-blue-50 transition-colors duration-150 group">
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{indicacao.id_indicacao}</td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{getNomeAluno(indicacao.id_aluno)}</td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{getNomeProfessor(indicacao.id_professor)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
                            indicacao.status_aprovacao === "aprovado"
                            ? "bg-green-100 text-green-700 group-hover:bg-green-200"
                            : indicacao.status_aprovacao === "recusado"
                              ? "bg-red-100 text-red-700 group-hover:bg-red-200"
                              : indicacao.status_aprovacao === "finalizada"
                                ? "bg-blue-100 text-blue-700 group-hover:bg-blue-200"
                                : "bg-yellow-100 text-yellow-700 group-hover:bg-yellow-200"
                        }`}
                        >
                          {indicacao.status_aprovacao}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{indicacao.observacao || "-"}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {indicacao.status_aprovacao === "pendente" && (
                            <>
                              <button
                                onClick={() => aprovarIndicacao(indicacao.id_indicacao)}
                                className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-3 py-2 text-xs font-medium text-white transition-all duration-200 hover:bg-green-600 hover:shadow-md active:scale-95 cursor-pointer"
                              >
                                <CheckCircle2 size={14} />
                                Aprovar
                              </button>

                              <button
                                onClick={() => recusarIndicacao(indicacao.id_indicacao)}
                                className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-xs font-medium text-white transition-all duration-200 hover:bg-red-600 hover:shadow-md active:scale-95 cursor-pointer"
                              >
                                <XCircle size={14} />
                                Recusar
                              </button>
                            </>
                          )}

                          {indicacao.status_aprovacao === "aprovado" && (
                            <button
                              onClick={() =>
                                router.push(`/dashboard/inscricoes/${indicacao.id_indicacao}`)
                              }
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-3 py-2 text-xs font-medium text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-md active:scale-95 cursor-pointer"
                            >
                              Finalizar inscrição
                            </button>
                          )}

                          {indicacao.status_aprovacao === "aprovado" && (
                            <span className="text-slate-500">Sem ações</span>
                          )}

                          {indicacao.status_aprovacao === "recusado" && (
                            <span className="text-slate-500">Sem ações</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}