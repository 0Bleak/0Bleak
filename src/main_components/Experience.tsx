import { Box, Container, Typography, Chip, Link } from '@mui/material';
import { motion } from 'framer-motion';

const Experience = () => {
const experiences = [
  {
    title: '5G Network Engineer Intern',
    company: 'Université Gustave Eiffel (LIGM)',
    period: 'Mar 2026 - Sep 2026',
    location: 'Marne-la-Vallée',
    points: [
      'Designed and built PVTR, a hybrid physical–virtual O-RAN testbed for dynamic slicing control in FRMCS (railway 5G).',
      'Deployed a disaggregated 5G stack: Open5GS core, srsRAN CU/DU and the O-RAN SC near-RT RIC, driving a USRP X310 SDR with real mobile devices.',
      'Developed RSlice, a PRB allocation xApp enforcing decisions over the E2 interface (E2SM-RC), with a safety mask protecting critical traffic.',
      'Built two execution modes: over-the-air with UGV robots and smartphones, and a virtual mode replaying CQI traces from a train at up to 350 km/h over ZeroMQ.',
      'Benchmarked RL agents (PPO, A2C, DQN) against best-CQI and KBL baselines on the physical infrastructure.',
      'Co-authored a demo paper accepted at MSWiM 2026.',
    ],
    tech: ['C/C++', 'Python', 'PyTorch', 'Docker', 'Linux', 'srsRAN', 'Open5GS', 'near-RT RIC', 'USRP X310', 'ZeroMQ', 'E2SM-RC'],
  },
  {
    title: 'Software Developer Intern',
    company: 'Somocap',
    period: 'Apr 2025 - Aug 2025',
    location: 'Ustaritz',
    points: [
      'Developed an automated cost-estimation solution for the manufacturing industry.',
      'Analyzed data from an Airbus batch to identify the root causes of anomalies.',
    ],
    tech: ['TypeScript', 'React', 'Node.js', 'Python', 'Docker', 'Git'],
  },
  {
    title: 'Frontend Developer Intern',
    company: 'Effyis Group',
    period: 'Jun 2023 - Aug 2023',
    location: 'Casablanca',
    points: [
      'Developed the user interface of a payment processing system.',
      'Integrated API endpoints for payment QR code generation.',
    ],
    tech: ['TypeScript', 'React', 'Spring Boot', 'Git'],
  },
];

const publications = [
  {
    title: 'Demo: PVTR, a Physical–Virtual O-RAN Testbed for FRMCS Slicing',
    authors: 'M. Tamimi, D. Kule Mukuhi, L. Mendiboure, S. Cherrier, R. Langar, M. Berbineau',
    venue: 'MSWiM 2026 (ACM/IEEE), Paris - demo paper',
    links: [
      { label: 'paper', href: 'https://hal.science/IFSTTAR/hal-05781128v1' },
      { label: 'demo video', href: 'https://www.youtube.com/watch?v=J1dG50p6PDU' },
    ],
  },
];

  return (
    <Box sx={{ minHeight: '100vh', py: 8 }}>
      <Container maxWidth="md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Typography variant="overline" sx={{ display: 'block', mb: 1, color: '#444' }}>
            EXPERIENCE
          </Typography>
          <Typography variant="h2" sx={{ mb: 5 }}>
            Professional
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {experiences.map((exp, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Box sx={{ borderLeft: '1px solid #1c1c1c', pl: 3, position: 'relative' }}>
                  {/* bronze timeline that draws itself as the entry scrolls in */}
                  <Box
                    component={motion.span}
                    aria-hidden
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                    sx={{
                      position: 'absolute',
                      left: -1,
                      top: 0,
                      bottom: 0,
                      width: '1px',
                      transformOrigin: 'top',
                      background: 'linear-gradient(180deg, #8b7355, rgba(139,115,85,0.15))',
                    }}
                  />
                  <Box
                    aria-hidden
                    sx={{
                      position: 'absolute',
                      left: -4,
                      top: 6,
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      bgcolor: '#0a0a0a',
                      border: '1px solid #8b7355',
                      boxShadow: index === 0 ? '0 0 0 4px rgba(139,115,85,0.15)' : 'none',
                    }}
                  />
                  <Typography variant="overline" sx={{ color: '#444', display: 'block', mb: 0.5 }}>
                    {exp.period}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#444' }}>
                  {exp.location}
                  </Typography>
                  <Typography variant="h3" sx={{ mb: 0.5 }}>
                    {exp.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#555', mb: 1.5 }}>
                    {exp.company}
                  </Typography>
                  <Box component="ul" sx={{ m: 0, mb: 1.5, pl: 0, listStyle: 'none' }}>
                    {exp.points.map((point, i) => (
                      <Typography
                        key={i}
                        component="li"
                        variant="body2"
                        sx={{
                          color: '#555',
                          mb: 0.5,
                          pl: 2,
                          position: 'relative',
                          '&::before': { content: '"-"', position: 'absolute', left: 0, color: '#333' },
                        }}
                      >
                        {point}
                      </Typography>
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {exp.tech.map((t) => (
                      <Chip
                        key={t}
                        label={t}
                        size="small"
                        sx={{
                          bgcolor: '#0e0e0e',
                          color: '#555',
                          border: '1px solid #1a1a1a',
                          height: 22,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </motion.div>
            ))}
          </Box>

          <Typography variant="overline" sx={{ display: 'block', mt: 10, mb: 1, color: '#444' }}>
            PUBLICATIONS
          </Typography>
          <Typography variant="h2" sx={{ mb: 5 }}>
            Research
          </Typography>

          {publications.map((pub, index) => (
            <Box
              key={index}
              component={motion.div}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              sx={{ borderLeft: '1px solid #8b7355', pl: 3 }}
            >
              <Typography variant="h3" sx={{ mb: 0.5 }}>
                {pub.title}
              </Typography>
              <Typography variant="body2" sx={{ color: '#555', mb: 0.5 }}>
                {pub.authors}
              </Typography>
              <Typography variant="body2" sx={{ color: '#444', fontStyle: 'italic', mb: 1.5 }}>
                {pub.venue}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                {pub.links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      color: '#777',
                      fontSize: '0.75rem',
                      textDecoration: 'none',
                      borderBottom: '1px solid #333',
                      '&:hover': { color: '#ccc', borderColor: '#555' },
                    }}
                  >
                    {l.label} ↗
                  </Link>
                ))}
              </Box>
            </Box>
          ))}
        </motion.div>
      </Container>
    </Box>
  );
};

export default Experience;
