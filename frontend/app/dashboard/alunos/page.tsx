"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Search, Users } from "lucide-react";import { API_URL } from "@/lib/api";
type Usuario = {
  id_usuario: number;
  nome: string;
  tipo_usuario: string;
};

type Aluno = {
  id_aluno: number;
  nome: string;
  matricula: string;
  id_escola: number;
  id_responsavel: number;
};

export default function AlunosPage() {
  const router = useRouter();
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [responsaveis, setResponsaveis] = useState<Usuario[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    async function carregarDados() {
      try {
        const resMe = await fetch(`${API_URL}/usuarios/me`, {
          headers,
        });

        if (!resMe.ok) {
          localStorage.removeItem("token");
          router.push("/login");
          return;
        }

        const usuarioLogado = await resMe.json();

        const resAlunos = await fetch(`${API_URL}/alunos/`, {
          headers,
        });

        if (!resAlunos.ok) {
          console.error("Erro ao buscar alunos:", await resAlunos.text());
          return;
        }

        const alunosData = await resAlunos.json();
        setAlunos(alunosData);

        if (usuarioLogado.tipo_usuario === "admin") {
          const resUsuarios = await fetch(
            `${API_URL}/usuarios/`,
            { headers }
          );

          if (resUsuarios.ok) {
            const usuariosData = await resUsuarios.json();
            setResponsaveis(
              usuariosData.filter(
                (u: Usuario) => u.tipo_usuario === "responsavel"
              )
            );
          }
        } else {
          setResponsaveis([]);
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, [router]);

  function getNomeResponsavel(id: number) {
    const resp = responsaveis.find((r) => r.id_usuario === id);
    return resp ? resp.nome : `ID ${id}`;
  }

  const alunosFiltrados = alunos.filter(
    (aluno) =>
      aluno.nome.toLowerCase().includes(busca.toLowerCase()) ||
      aluno.matricula.toLowerCase().includes(busca.toLowerCase())
  );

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

            <h1 className="text-3xl font-bold tracking-tight">Alunos</h1>
            <p className="mt-1 text-slate-600">
              Gerencie e acompanhe os alunos cadastrados no sistema.
            </p>
          </div>

          <button
            onClick={() => router.push("/dashboard/alunos/novo_aluno")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 font-medium text-white shadow-sm hover:bg-green-600 hover:shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <Plus size={18} />
            Novo aluno
          </button>
        </header>

        <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 group cursor-pointer">
            <p className="text-sm text-slate-500 group-hover:text-slate-600">Total de alunos</p>
            <h2 className="mt-2 text-3xl font-bold group-hover:text-green-600 transition-colors">{alunos.length}</h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 group cursor-pointer">
            <p className="text-sm text-slate-500 group-hover:text-slate-600">Alunos exibidos</p>
            <h2 className="mt-2 text-3xl font-bold group-hover:text-blue-600 transition-colors">{alunosFiltrados.length}</h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 group">
            <p className="text-sm text-slate-500 group-hover:text-slate-600">Módulo</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-blue-700 group-hover:bg-blue-100 transition-all duration-200">
              <Users size={18} />
              Cadastro e consulta
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="relative max-w-md group">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-green-500 transition-colors"
            />
            <input
              type="text"
              placeholder="Buscar por nome ou matrícula"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 hover:border-slate-400"
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-6">
              <p className="text-slate-600">Carregando alunos...</p>
            </div>
          ) : alunosFiltrados.length === 0 ? (
            <div className="p-6">
              <p className="text-slate-600">Nenhum aluno encontrado.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="bg-slate-50 text-sm text-slate-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">ID</th>
                    <th className="px-6 py-4 font-semibold">Nome</th>
                    <th className="px-6 py-4 font-semibold">Matrícula</th>
                    <th className="px-6 py-4 font-semibold">Escola</th>
                    <th className="px-6 py-4 font-semibold">Responsável</th>
                    <th className="px-6 py-4 font-semibold">Ações</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 text-sm">
                  {alunosFiltrados.map((aluno) => (
                    <tr key={aluno.id_aluno} className="hover:bg-green-50 transition-colors duration-150 group">
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{aluno.id_aluno}</td>
                      <td className="px-6 py-4 font-medium group-hover:text-green-700 transition-colors">{aluno.nome}</td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{aluno.matricula}</td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">{aluno.id_escola}</td>
                      <td className="px-6 py-4 text-slate-600 group-hover:text-slate-900">
                        {getNomeResponsavel(aluno.id_responsavel)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            router.push(`/dashboard/alunos/${aluno.id_aluno}`)
                          }
                          className="rounded-lg bg-blue-500 px-3 py-2 text-xs font-medium text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-md active:scale-95"
                        >
                          Ver progresso
                        </button>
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