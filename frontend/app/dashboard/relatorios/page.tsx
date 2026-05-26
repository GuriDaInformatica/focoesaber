"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, AlertTriangle, BarChart3, Search } from "lucide-react";
import { API_URL } from "@/lib/api";

type RelatorioFrequencia = {
  total_aulas: number;
  presencas: number;
  faltas: number;
  percentual_presenca: number;
};

type AlunoRisco = {
  id_aluno: number;
  nome: string;
  percentual: number;
};

type StatusAluno = {
  id_aluno: number;
  percentual: number;
  status: string;
};

type AlunoBusca = {
  id_aluno: number;
  nome: string;
  matricula: string;
};

export default function RelatoriosPage() {
  const router = useRouter();

  const [nomeAluno, setNomeAluno] = useState("");
  const [idAlunoSelecionado, setIdAlunoSelecionado] = useState<number | null>(null);
  const [nomeSelecionado, setNomeSelecionado] = useState("");

  const [alunosEncontrados, setAlunosEncontrados] = useState<AlunoBusca[]>([]);
  const [frequencia, setFrequencia] = useState<RelatorioFrequencia | null>(null);
  const [statusAluno, setStatusAluno] = useState<StatusAluno | null>(null);
  const [alunosRisco, setAlunosRisco] = useState<AlunoRisco[]>([]);

  function getToken() {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return null;
    }
    return token;
  }

  async function buscarAlunoPorNome() {
    if (!nomeAluno.trim()) {
      alert("Digite o nome do aluno.");
      return;
    }

    const token = getToken();
    if (!token) return;

    try {
      // CORRIGIDO: adicionado Authorization — /alunos/buscar exige autenticação
      const response = await fetch(
        `${API_URL}/alunos/buscar/${encodeURIComponent(nomeAluno)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Aluno não encontrado");
        setAlunosEncontrados([]);
        setIdAlunoSelecionado(null);
        setNomeSelecionado("");
        return;
      }

      setAlunosEncontrados(data);
      setFrequencia(null);
      setStatusAluno(null);
    } catch (error) {
      console.error("Erro ao buscar aluno:", error);
      alert("Não foi possível buscar o aluno.");
    }
  }

  async function buscarFrequencia() {
    if (!idAlunoSelecionado) {
      alert("Selecione um aluno antes de consultar a frequência.");
      return;
    }

    const token = getToken();
    if (!token) return;

    try {
      // CORRIGIDO: adicionado Authorization
      const response = await fetch(
        `${API_URL}/relatorios/frequencia/${idAlunoSelecionado}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Erro ao buscar frequência");
        return;
      }

      setFrequencia(data);
    } catch (error) {
      console.error("Erro ao buscar frequência:", error);
    }
  }

  async function buscarStatus() {
    if (!idAlunoSelecionado) {
      alert("Selecione um aluno antes de consultar o status.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/relatorios/status/${idAlunoSelecionado}`
      );
      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Erro ao buscar status");
        return;
      }

      setStatusAluno(data);
    } catch (error) {
      console.error("Erro ao buscar status:", error);
    }
  }

  async function buscarAlunosRisco() {
    const token = getToken();
    if (!token) return;

    try {
      // CORRIGIDO: adicionado Authorization — /relatorios/alunos-risco exige admin/professor
      const response = await fetch(`${API_URL}/relatorios/alunos-risco`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Erro ao buscar alunos em risco");
        return;
      }

      setAlunosRisco(data);
    } catch (error) {
      console.error("Erro ao buscar alunos em risco:", error);
    }
  }

  function corStatus(status?: string) {
    // CORRIGIDO: os valores retornados pelo backend são "Ativo", "Risco", "Critico" (com maiúscula)
    if (status === "Ativo") return "bg-green-100 text-green-700";
    if (status === "Risco") return "bg-yellow-100 text-yellow-700";
    if (status === "Critico") return "bg-red-100 text-red-700";
    return "bg-slate-100 text-slate-700";
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8 text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <button
              onClick={() => router.push("/dashboard")}
              className="mb-4 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors duration-200 group cursor-pointer"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Voltar ao dashboard
            </button>

            <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
            <p className="mt-1 text-slate-600">
              Consulte frequência, status e alunos em situação de risco.
            </p>
          </div>
        </header>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Consulta por aluno</h2>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative w-full md:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Digite o nome do aluno"
                value={nomeAluno}
                onChange={(e) => setNomeAluno(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 hover:border-slate-400 transition-all duration-200"
              />
            </div>

            <button
              onClick={buscarAlunoPorNome}
              className="rounded-xl bg-green-500 px-5 py-3 font-medium text-white hover:bg-green-600 hover:shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
            >
              Buscar aluno
            </button>

            <button
              onClick={buscarFrequencia}
              className="rounded-xl bg-blue-500 px-5 py-3 font-medium text-white hover:bg-blue-600 hover:shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
            >
              Ver frequência
            </button>

            <button
              onClick={buscarStatus}
              className="rounded-xl bg-indigo-500 px-5 py-3 font-medium text-white hover:bg-indigo-600 hover:shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
            >
              Ver status
            </button>

            <button
              onClick={buscarAlunosRisco}
              className="rounded-xl bg-red-500 px-5 py-3 font-medium text-white hover:bg-red-600 hover:shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
            >
              Alunos em risco
            </button>
          </div>

          {alunosEncontrados.length > 0 && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-sm font-medium text-slate-700">
                Selecione o aluno encontrado:
              </p>

              <div className="flex flex-col gap-2">
                {alunosEncontrados.map((aluno) => (
                  <button
                    key={aluno.id_aluno}
                    onClick={() => {
                      setIdAlunoSelecionado(aluno.id_aluno);
                      setNomeSelecionado(aluno.nome);
                      setFrequencia(null);
                      setStatusAluno(null);
                    }}
                    className={`rounded-xl border px-4 py-3 text-left transition-all duration-200 cursor-pointer ${
                      idAlunoSelecionado === aluno.id_aluno
                        ? "border-green-500 bg-green-50"
                        : "border-slate-200 bg-white hover:bg-slate-100 hover:border-slate-300"
                    }`}
                  >
                    <p className="font-medium text-slate-900">{aluno.nome}</p>
                    <p className="text-sm text-slate-500">
                      Matrícula: {aluno.matricula} | ID interno: {aluno.id_aluno}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {idAlunoSelecionado && (
            <div className="mt-4">
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 inline-flex items-center gap-2">
                ✓ Aluno selecionado: {nomeSelecionado}
              </span>
            </div>
          )}
        </section>

        {frequencia && (
          <section className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <p className="text-sm text-slate-500 group-hover:text-slate-600">Total de aulas</p>
              <h3 className="mt-2 text-3xl font-bold group-hover:text-blue-600 transition-colors">{frequencia.total_aulas}</h3>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <p className="text-sm text-slate-500 group-hover:text-slate-600">Presenças</p>
              <h3 className="mt-2 text-3xl font-bold group-hover:text-green-600 transition-colors">{frequencia.presencas}</h3>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <p className="text-sm text-slate-500 group-hover:text-slate-600">Faltas</p>
              <h3 className="mt-2 text-3xl font-bold group-hover:text-red-600 transition-colors">{frequencia.faltas}</h3>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <p className="text-sm text-slate-500 group-hover:text-slate-600">Presença</p>
              <h3 className="mt-2 text-3xl font-bold group-hover:text-purple-600 transition-colors">
                {frequencia.percentual_presenca}%
              </h3>
            </div>
          </section>
        )}

        {statusAluno && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="text-blue-600" size={20} />
              <h2 className="text-lg font-semibold">Status do aluno</h2>
            </div>

            <div className="flex flex-col gap-2 text-sm">
              <p>
                <strong>ID do aluno:</strong> {statusAluno.id_aluno}
              </p>
              <p>
                <strong>Percentual:</strong> {statusAluno.percentual}%
              </p>
              <div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${corStatus(
                    statusAluno.status
                  )}`}
                >
                  {statusAluno.status}
                </span>
              </div>
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
            <AlertTriangle className="text-red-600" size={20} />
            <h2 className="text-lg font-semibold">Alunos em risco</h2>
          </div>

          {alunosRisco.length === 0 ? (
            <div className="p-6">
              <p className="text-slate-600">Nenhum dado carregado ainda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="bg-slate-50 text-sm text-slate-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 font-semibold">Nome</th>
                    <th className="px-6 py-4 font-semibold">Percentual</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 text-sm">
                  {alunosRisco.map((aluno) => (
                    <tr key={aluno.id_aluno} className="hover:bg-slate-50">
                      <td className="px-6 py-4">{aluno.id_aluno}</td>
                      <td className="px-6 py-4 font-medium">{aluno.nome}</td>
                      <td className="px-6 py-4">{aluno.percentual}%</td>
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
