"use client";

import { useState } from "react";
import { UserProfile } from "@/types";

const AFP_LIST = [
  "AFP Capital",
  "AFP Cuprum",
  "AFP Habitat",
  "AFP Planvital",
  "AFP ProVida",
  "AFP Uno",
  "Sin AFP / No sé",
];

interface ProfileFormProps {
  onSubmit: (profile: UserProfile) => void;
  loading: boolean;
}

export default function ProfileForm({ onSubmit, loading }: ProfileFormProps) {
  const [form, setForm] = useState<UserProfile>({
    nombre: "",
    edad: 35,
    genero: "masculino",
    salarioBruto: 800000,
    afp: "AFP Habitat",
    anosCotizados: 10,
    saldoAfp: 5000000,
    tipoTrabajador: "dependiente",
  });

  const handle = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: ["edad", "salarioBruto", "anosCotizados", "saldoAfp"].includes(name)
        ? Number(value.replace(/\./g, ""))
        : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const formatCLP = (n: number) => n.toLocaleString("es-CL");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-full mb-4">
            <span className="text-3xl">🇨🇱</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Consultor de Pensiones Chile
          </h1>
          <p className="text-blue-200 text-lg">
            Ley 21.735 · Reforma Previsional 2025 · Análisis Personalizado
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-2xl p-8"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Tu perfil previsional
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Nombre */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre
              </label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handle}
                required
                placeholder="¿Cómo te llamas?"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>

            {/* Edad */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Edad
              </label>
              <input
                type="number"
                name="edad"
                value={form.edad}
                onChange={handle}
                min={18}
                max={80}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
              />
            </div>

            {/* Género */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Género
              </label>
              <select
                name="genero"
                value={form.genero}
                onChange={handle}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
              >
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
              </select>
            </div>

            {/* Salario */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Salario bruto mensual ($)
              </label>
              <input
                type="text"
                name="salarioBruto"
                value={formatCLP(form.salarioBruto)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\./g, "").replace(/[^0-9]/g, "");
                  setForm((prev) => ({ ...prev, salarioBruto: Number(raw) || 0 }));
                }}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
              />
            </div>

            {/* AFP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                AFP actual
              </label>
              <select
                name="afp"
                value={form.afp}
                onChange={handle}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
              >
                {AFP_LIST.map((afp) => (
                  <option key={afp} value={afp}>
                    {afp}
                  </option>
                ))}
              </select>
            </div>

            {/* Años cotizados */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Años cotizando
              </label>
              <input
                type="number"
                name="anosCotizados"
                value={form.anosCotizados}
                onChange={handle}
                min={0}
                max={50}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
              />
            </div>

            {/* Saldo AFP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Saldo aprox. en AFP ($)
              </label>
              <input
                type="text"
                name="saldoAfp"
                value={formatCLP(form.saldoAfp)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\./g, "").replace(/[^0-9]/g, "");
                  setForm((prev) => ({ ...prev, saldoAfp: Number(raw) || 0 }));
                }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
              />
            </div>

            {/* Tipo trabajador */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de trabajador
              </label>
              <select
                name="tipoTrabajador"
                value={form.tipoTrabajador}
                onChange={handle}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
              >
                <option value="dependiente">Dependiente (empleado)</option>
                <option value="independiente">Independiente (honorarios)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !form.nombre}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Cargando información de la reforma...
              </>
            ) : (
              <>
                Iniciar consulta personalizada →
              </>
            )}
          </button>

          <p className="mt-4 text-xs text-gray-400 text-center">
            Tus datos son privados y no se almacenan. Solo se usan para personalizar la consulta.
          </p>
        </form>
      </div>
    </div>
  );
}
