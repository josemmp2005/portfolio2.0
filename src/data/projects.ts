import type { ImageMetadata } from 'astro';
import nonnappImg from '../assets/projects/nonnapp-proyecto.webp';
import fitopriceImg from '../assets/projects/fitoprice-proyect.webp';
import myhandstatsImg from '../assets/projects/myhandstats-proyect.webp';
import churnImg from '../assets/projects/churn360.webp';
import portfoliosImg from '../assets/projects/proyectoPortfolio2.webp';
import pozosImg from '../assets/projects/pozosmatilla.webp';
import agroImg from '../assets/projects/proyecto-agro.webp';

export interface Project {
  title: string;
  description: string;
  descKey: string;
  /** Captura del proyecto: Astro genera versiones optimizadas en varios tamaños. */
  image: ImageMetadata;
  alt: string;
  tech: string[];
  github: string | null;
  web: string | null;
  /** Bento footprint: 'lg' = featured 2x2, 'wide' = 2x1, unset = 1x1. */
  size?: 'lg' | 'wide';
  featured?: boolean;
}

export const projects: Project[] = [
  {
    title: 'Nonnapp',
    description:
      'Aplicación web que genera recetas con inteligencia artificial inspiradas en la cocina de la abuela: el usuario indica ingredientes o antojos y la IA propone recetas caseras paso a paso. Frontend en React con TypeScript, base de datos PostgreSQL en Neon, backend en Render y frontend en Netlify.',
    descKey: 'projNonnappDesc',
    image: nonnappImg,
    alt: 'Página de inicio de Nonnapp, generador de recetas con IA',
    tech: ['React', 'TypeScript', 'PostgreSQL', 'Neon', 'Render', 'Netlify'],
    github: 'https://github.com/josemmp2005/nonnapp',
    web: 'https://nonnapp.netlify.app/',
    size: 'lg',
    featured: true,
  },
  {
    title: 'FitoPrice',
    description:
      'Sistema automatizado de web scraping que recopila y analiza precios de productos fitosanitarios para compararlos entre proveedores. Los flujos de datos se orquestan con n8n y el procesamiento se hace con Python y JavaScript.',
    descKey: 'projFitopriceDesc',
    image: fitopriceImg,
    alt: 'Página de inicio de FitoPrice, comparador de precios de productos fitosanitarios',
    tech: ['Python', 'n8n', 'JavaScript', 'Web scraping'],
    github: 'https://github.com/josemmp2005/fitoprice',
    web: 'https://fitoprice.netlify.app/',
    size: 'wide',
  },
  {
    title: 'MyHandStats',
    description:
      'Aplicación para el análisis de estadísticas de balonmano, desarrollada como Trabajo de Fin de Grado. Permite registrar y visualizar datos de partidos y jugadores. Backend en Python, interfaz en React y base de datos PostgreSQL en Supabase.',
    descKey: 'projMyhandstatsDesc',
    image: myhandstatsImg,
    alt: 'Página de inicio de MyHandStats, estadísticas de balonmano',
    tech: ['React', 'Python', 'PostgreSQL'],
    github: 'https://github.com/pmerida08/myHandStats',
    web: 'https://myhandstats.netlify.app/',
    size: 'wide',
  },
  {
    title: 'ChurnPredict 360',
    description:
      'Proyecto de machine learning end-to-end para predecir la fuga de clientes de una empresa de telecomunicaciones. Incluye limpieza de datos, pipeline de preprocesamiento con scikit-learn, entrenamiento de un modelo de regresión logística y una app interactiva con Streamlit.',
    descKey: 'projChurnpredictDesc',
    image: churnImg,
    alt: 'App de Streamlit de ChurnPredict 360 con una predicción de fuga de clientes',
    tech: ['Python', 'pandas', 'scikit-learn', 'Streamlit'],
    github: 'https://github.com/josemmp2005/churnpredict-360',
    web: null,
  },
  {
    title: 'Gestión de Portfolios',
    description:
      'Aplicación web para la creación y edición de portfolios: proyectos, habilidades y experiencias. Construida con HTML, CSS, PHP y MySQL.',
    descKey: 'projPortfoliosDesc',
    image: portfoliosImg,
    alt: 'Captura de la aplicación Gestión de Portfolios',
    tech: ['HTML', 'CSS', 'PHP', 'MySQL'],
    github: 'https://github.com/josemmp2005/proyecto_portfolios',
    web: null,
  },
  {
    title: 'Pozos Francisco Matilla',
    description:
      'Sitio informativo sobre localización y servicios de pozos, con diseño responsive y contenido optimizado para móviles.',
    descKey: 'projPozosDesc',
    image: pozosImg,
    alt: 'Página de inicio de Pozos Francisco Matilla',
    tech: ['HTML', 'CSS', 'JavaScript'],
    github: null,
    web: 'https://pozosfranciscomatilla.com/',
  },
  {
    title: 'Agroquímicos Mayén',
    description:
      'Página web corporativa con diseño responsive y panel de administración de productos, construida con Astro.',
    descKey: 'projAgroDesc',
    image: agroImg,
    alt: 'Página de inicio de la web corporativa de Agroquímicos Mayén',
    tech: ['Astro'],
    github: 'https://github.com/josemmp2005/AgroMayenWeb',
    web: 'https://agromayen.netlify.app/',
  },
];
