/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ruler, Table as TableIcon, Layout, Info, ChevronDown, Languages } from 'lucide-react';

type Unit = 'mm' | 'cm' | 'm';
type Language = 'es' | 'en';

const conversionFactors: Record<Unit, number> = {
  mm: 0.1,
  cm: 1,
  m: 100,
};

const translations = {
  es: {
    title: 'Calculadora de Secciones de Canal',
    description: 'Ingrese el ancho del canal para calcular secciones espaciadas equitativamente, posiciones de delimitadores y puntos centrales.',
    widthLabel: 'Ancho del Canal',
    sectionsCalculated: 'secciones calculadas',
    visualRep: 'Representación Visual',
    scrollHint: 'Desplazar para explorar',
    delimiters: 'Delimitadores',
    centers: 'Centros',
    tableTitle: 'Tabla de Mediciones',
    colSection: 'Sección',
    colStart: 'Inicio',
    colCenter: 'Centro',
    colEnd: 'Fin',
    rule: 'Regla: <100cm (3 secciones) | 100-250cm (5 secciones) | >250cm (10 secciones)',
    placeholder: 'Ingrese el ancho en',
  },
  en: {
    title: 'Canal Section Calculator',
    description: 'Enter the canal width to calculate equally spaced sections, delimiter positions, and center points.',
    widthLabel: 'Canal Width',
    sectionsCalculated: 'sections calculated',
    visualRep: 'Visual Representation',
    scrollHint: 'Scroll to explore',
    delimiters: 'Delimiters',
    centers: 'Centers',
    tableTitle: 'Measurement Table',
    colSection: 'Section',
    colStart: 'Start',
    colCenter: 'Center',
    colEnd: 'End',
    rule: 'Rule: <100cm (3 sections) | 100-250cm (5 sections) | >250cm (10 sections)',
    placeholder: 'Enter width in',
  },
};

export default function App() {
  const [width, setWidth] = useState<number>(90);
  const [unit, setUnit] = useState<Unit>('cm');
  const [lang, setLang] = useState<Language>('es');

  const t = translations[lang];

  const { numSections, delimiters, centers, widthInCm } = useMemo(() => {
    const wInCm = width * conversionFactors[unit];
    let n = 3;
    if (wInCm >= 100 && wInCm <= 250) {
      n = 5;
    } else if (wInCm > 250) {
      n = 10;
    }

    const sw = wInCm / n;
    const d = Array.from({ length: n + 1 }, (_, i) => i * sw);
    const c = Array.from({ length: n }, (_, i) => (i + 0.5) * sw);

    return {
      numSections: n,
      delimiters: d,
      centers: c,
      widthInCm: wInCm,
    };
  }, [width, unit]);

  // Helper to format values back to the selected unit
  const formatValue = (valInCm: number) => {
    const val = valInCm / conversionFactors[unit];
    if (unit === 'm') return val.toFixed(3);
    if (unit === 'mm') return val.toFixed(0);
    return val.toFixed(1);
  };

  const handleUnitChange = (newUnit: Unit) => {
    const oldFactor = conversionFactors[unit];
    const newFactor = conversionFactors[newUnit];
    const newWidth = (width * oldFactor) / newFactor;
    setUnit(newUnit);
    setWidth(Number(newWidth.toFixed(4))); // Use toFixed to avoid floating point issues
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg text-white">
                <Ruler size={24} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {t.title}
              </h1>
            </div>
            <p className="text-slate-500 max-w-2xl">
              {t.description}
            </p>
          </div>
          
          <button
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm text-sm font-semibold text-slate-700"
          >
            <Languages size={18} className="text-blue-600" />
            {lang === 'es' ? 'English' : 'Español'}
          </button>
        </header>

        {/* Input Section */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="flex-1 space-y-2">
              <label htmlFor="width-input" className="block text-sm font-medium text-slate-700">
                {t.widthLabel}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    id="width-input"
                    type="number"
                    min="0.001"
                    step="any"
                    value={width || ''}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-lg font-semibold"
                    placeholder={`${t.placeholder} ${unit}...`}
                  />
                </div>
                <div className="relative">
                  <select
                    value={unit}
                    onChange={(e) => handleUnitChange(e.target.value as Unit)}
                    className="appearance-none block h-full px-4 py-3 pr-10 bg-slate-100 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-semibold cursor-pointer text-slate-700"
                  >
                    <option value="mm">mm</option>
                    <option value="cm">cm</option>
                    <option value="m">m</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl border border-blue-100">
              <Info size={18} />
              <span className="text-sm font-medium">
                {numSections} {t.sectionsCalculated}
              </span>
            </div>
          </div>
        </section>

        {/* Visual Representation */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-semibold">
              <Layout size={20} />
              <h2>{t.visualRep}</h2>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded">
              {t.scrollHint}
            </span>
          </div>
          
          <div className="overflow-x-auto pb-4 -mx-2 px-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            <div className="relative pt-20 pb-24 px-8 min-w-[900px]">
              {/* Main Canal Line */}
              <div className="h-4 bg-slate-100 rounded-full border border-slate-200 relative">
                {/* Delimiters */}
                {delimiters.map((pos, i) => (
                  <div
                    key={`delim-${i}`}
                    className="absolute top-1/2 -translate-y-1/2 w-0.5 h-10 bg-slate-800"
                    style={{ left: `${(pos / widthInCm) * 100}%` }}
                  >
                    <div className="absolute -top-14 left-1/2 -translate-x-1/2 text-[10px] font-black text-slate-900 whitespace-nowrap bg-white px-1 rounded shadow-sm border border-slate-100">
                      {formatValue(pos)}
                    </div>
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-tighter text-slate-500 font-bold">
                      D{i}
                    </div>
                  </div>
                ))}

                {/* Centers */}
                {centers.map((pos, i) => (
                  <div
                    key={`center-${i}`}
                    className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-white shadow-md"
                    style={{ left: `${(pos / widthInCm) * 100}%`, transform: 'translate(-50%, -50%)' }}
                  >
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 text-[10px] font-black text-blue-700 whitespace-nowrap bg-blue-50 px-1 rounded shadow-sm border border-blue-100">
                      {formatValue(pos)}
                    </div>
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-tighter text-blue-400 font-bold">
                      C{i + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-6 text-xs font-medium border-t border-slate-50 pt-4">
            <div className="flex items-center gap-2">
              <div className="w-0.5 h-3 bg-slate-800"></div>
              <span className="text-slate-600">{t.delimiters} ({unit})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <span className="text-slate-600">{t.centers} ({unit})</span>
            </div>
          </div>
        </section>

        {/* Results Table */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-semibold">
              <TableIcon size={20} />
              <h2>{t.tableTitle}</h2>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-6 py-4 border-b border-slate-100">{t.colSection}</th>
                  <th className="px-6 py-4 border-b border-slate-100">{t.colStart} ({unit})</th>
                  <th className="px-6 py-4 border-b border-slate-100">{t.colCenter} ({unit})</th>
                  <th className="px-6 py-4 border-b border-slate-100">{t.colEnd} ({unit})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <AnimatePresence mode="popLayout">
                  {centers.map((center, i) => (
                    <motion.tr
                      key={`row-${i}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2, delay: i * 0.05 }}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">{t.colSection} {i + 1}</td>
                      <td className="px-6 py-4 text-slate-600">{formatValue(delimiters[i])}</td>
                      <td className="px-6 py-4 text-blue-600 font-semibold">{formatValue(center)}</td>
                      <td className="px-6 py-4 text-slate-600">{formatValue(delimiters[i + 1])}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer Info */}
        <footer className="text-center text-slate-400 text-sm pb-8">
          <p>{t.rule}</p>
        </footer>
      </div>
    </div>
  );
}
