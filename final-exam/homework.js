window.ASTR1102_FINAL_STUDY = {
  id: 'final-exam',
  title: 'Final Exam',
  version: 1,
  lectureIds: ['lecture-31', 'lecture-32', 'lecture-33', 'lecture-34', 'lecture-35', 'lecture-36', 'lecture-37', 'lecture-38'],
  practiceKey: 'astr1102-final-practice-v1',
  uiKey: 'astr1102-final-ui-v1',
  homeworkUrl: '#/topic/questions/homework',
  questions: [
    {
      conceptId: 'final-exam-concept-dark-matter-candidates',
      responseType: 'single',
      prompt: 'Which of the following definitely cannot account for the composition/nature of Dark Matter?',
      choices: [
        'Neutrinos',
        'Hidden black holes, white dwarfs and brown dwarfs',
        'Exotic particles like "axion" that weakly, if at all, interact with light',
        'Dark nebulae'
      ],
      answer: 3,
      explanation: 'Dark nebulae are clouds of ordinary gas and dust. They look dark because dust obscures visible light from behind the cloud.'
    },
    {
      conceptId: 'final-exam-concept-structure-formation',
      responseType: 'single',
      prompt: 'What is the most important thing about dark matter?',
      choices: [
        'It causes gravitational lensing to light from background galaxies',
        "It's made of yet unknown particles",
        'It contributes to the accelerated expansion of the Universe',
        'It drove large-scale structure formation leading to the formation of the first galaxy clusters'
      ],
      answer: 3,
      explanation: "Dark matter's gravity helped matter clump together in the early universe, driving large-scale structure formation and the formation of the first galaxy clusters."
    },
    {
      conceptId: 'final-exam-concept-cosmology-matches',
      responseType: 'match',
      prompt: 'Find the right matches.',
      rows: [
        'Cosmic Microwave Background (CMB) radiation',
        'Evidence that the Universe is undergoing an accelerated expansion',
        "Hubble's law",
        'Dark Matter',
        'Dark Energy'
      ].map(label => ({label})),
      choices: [
        'Needed in order to explain the properties of galaxy rotation curves',
        'Necessary to account for evidence that the expansion of the Universe is accelerating',
        'Measurements to distances of Type Ia supernovae',
        'The further away a galaxy is, the faster it recedes away from ours',
        'First light to escape matter since the Big Bang'
      ],
      answer: [4, 2, 3, 0, 1],
      explanation: "The CMB is the first light to escape matter after the Big Bang. Hubble's law connects distance and recession speed. Type Ia supernova distances show the acceleration associated with dark energy, and dark matter explains galaxy rotation curves."
    }
  ].map((question, index) => ({
    ...question,
    id: 'final-exam-item-homework-13-q' + (index + 1),
    moduleId: 'homework-13',
    source: 'Moodle Homework 13 · Question ' + (index + 1),
    sourceUrl: ["#/topic/questions/homework/homework-34", "#/topic/questions/homework/homework-35", "#/topic/questions/homework/homework-36"][index]
  }))
};
