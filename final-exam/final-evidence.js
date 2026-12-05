/* Public course sources use the same stable question and progress IDs as the original Final lab. */
(() => {
  'use strict';

  const curriculum = window.ASTRFinalCourse;
  const sources = window.ASTRFinalCourseQuestions;
  const originals = new Map(sources.questions.map(question => [question.id, question]));
  const files = {'focus-figures/bar.jpg':'evidence/figures/bar.jpg', 'focus-figures/granules.jpg':'evidence/figures/granules.jpg'};

  function url(value, questionId) {
    if (!value) return '';
    // Saved attempts can still point at a page from the earlier imported packet.
    if (/^evidence\/(?:returned-exam-|homework\/)/.test(value)) {
      return originals.get(questionId)?.sourceUrl || '#/topic/questions/' + (value.includes('homework/') ? 'homework' : 'pastExam');
    }
    if (value === 'https://moodle.lsu.edu/mod/quiz/view.php?id=3765123') return '#/topic/questions/homework';
    return files[value] || value;
  }

  window.ASTRFinalEvidence = {archive:sources.archive, url};
  window.ASTRFinalSources = {url};
  window.ASTR1102_FINAL_STUDY.simulatorKey = 'astr1102-final-simulator-attempts-v1';
  window.ASTR1102_FOCUS = {units:curriculum.units};
  window.ASTR1102_FOCUS_ASSESSMENT = {version:curriculum.version, questions:[...sources.questions, ...curriculum.gaps]};
  window.ASTR1102_MOCK_ASSESSMENT = {questions:curriculum.mocks};
  window.ASTR1102_MOCK_FORMS = curriculum.forms;
})();
