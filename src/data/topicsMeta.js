import { t } from './helpers'

/** Lightweight descriptors of the three reference sections (no content – safe to import anywhere). */
export const TOPIC_META = [
  {
    id: 'pharma',
    path: '/pharma',
    icon: 'sym_r_medication',
    color: '#3fd9b8',
    name: t('Фармацевтика', 'Pharmaceutics'),
    lead: t('Как лекарството влиза, действа и излиза от тялото, лекарствени форми, групи, взаимодействия и антидоти.', 'How a drug gets in, acts and leaves the body; dosage forms, classes, interactions and antidotes.')
  },
  {
    id: 'hormones',
    path: '/hormones',
    icon: 'sym_r_hub',
    color: '#ff9eb5',
    name: t('Хормони', 'Hormones'),
    lead: t('Жлези, хормони, обратни връзки и как се чете хормоналният профил.', 'Glands, hormones, feedback loops and how to read a hormone panel.')
  },
  {
    id: 'peptides',
    path: '/peptides',
    icon: 'sym_r_polymer',
    color: '#b48cff',
    name: t('Пептиди', 'Peptides'),
    lead: t('От пептидната връзка до инсулина, GLP-1 агонистите и пептидните радиофармацевтици – в 3D.', 'From the peptide bond to insulin, GLP-1 agonists and peptide radiopharmaceuticals – in 3D.')
  }
]
