import type { RecruitmentAssessment } from '../types/recruitment';

export function buildMarkdownReport(a: RecruitmentAssessment): string {
  const lines: string[] = [];
  const candidateName = a.cvAnalysis?.candidateLabel || 'Candidate';
  const roleLabel = a.vacancy.title || a.designation || 'Untitled Role';

  lines.push(`# Candidate Interview Report — ${candidateName}`);
  lines.push('');
  lines.push(`- **Department:** ${a.department || 'Not specified'}`);
  lines.push(`- **Designation:** ${a.designation || 'Not specified'} (${a.organizationalTier})`);
  lines.push(`- **Vacancy Title:** ${roleLabel}`);
  lines.push(`- **Report Updated:** ${new Date(a.updatedAt).toLocaleString()}`);
  lines.push('');

  lines.push(`## 1. Vacancy Requirements`);
  lines.push(`- **Experience:** ${a.vacancy.experienceMin || '—'} to ${a.vacancy.experienceMax || '—'} years`);
  lines.push(`- **Education:** ${a.vacancy.education || 'Not specified'}`);
  lines.push(`- **Industry:** ${a.vacancy.industry || 'Not specified'}`);
  lines.push(`- **Location / Mode:** ${a.vacancy.location || 'Not specified'}${a.vacancy.workMode ? ` (${a.vacancy.workMode})` : ''}`);
  lines.push(`- **Reporting To:** ${a.vacancy.reportingTo || 'Not specified'}`);
  lines.push(`- **Technical Skills:** ${a.vacancy.technicalSkills || 'Not specified'}`);
  lines.push(`- **Software / Tools:** ${a.vacancy.softwareTools || 'Not specified'}`);
  if (a.vacancy.responsibilities) {
    lines.push(`\n**Key Responsibilities**\n${a.vacancy.responsibilities}`);
  }
  lines.push('');

  if (a.cvAnalysis) {
    lines.push(`## 2. Candidate CV Analysis (Factual Summary)`);
    lines.push(`- **Candidate:** ${a.cvAnalysis.candidateLabel}`);
    lines.push(`- **Latest Role:** ${a.cvAnalysis.currentOrLatestRole}`);
    lines.push(`- **Total Stated Experience:** ${a.cvAnalysis.totalStatedExperience}`);
    lines.push(`\n${a.cvAnalysis.summary}`);
    if (a.cvAnalysis.qualifications.length) {
      lines.push(`\n**Qualifications:** ${a.cvAnalysis.qualifications.join('; ')}`);
    }
    if (a.cvAnalysis.technicalSkills.length) {
      lines.push(`**Technical Skills:** ${a.cvAnalysis.technicalSkills.join(', ')}`);
    }
    if (a.cvAnalysis.softwareKnowledge.length) {
      lines.push(`**Software Knowledge:** ${a.cvAnalysis.softwareKnowledge.join(', ')}`);
    }
    if (a.cvAnalysis.certifications.length) {
      lines.push(`**Certifications:** ${a.cvAnalysis.certifications.join(', ')}`);
    }
    if (a.cvAnalysis.verificationFlags.length) {
      lines.push(`\n**Claims Requiring Verification:**`);
      a.cvAnalysis.verificationFlags.forEach((f) => lines.push(`- ${f}`));
    }
    lines.push('');
  }

  if (a.matchResult) {
    lines.push(`## 3. CV-to-Vacancy Match Score: ${a.matchResult.overallScore}/100 (${a.matchResult.fitLabel})`);
    lines.push(a.matchResult.executiveSummary);
    lines.push('');
    lines.push(`| Criterion | Weight | Score | Status | Evidence |`);
    lines.push(`| --- | ---: | ---: | --- | --- |`);
    a.matchResult.criteriaScores.forEach((c) => {
      lines.push(`| ${c.criterion} | ${c.weight}% | ${c.score}/100 | ${c.status} | ${c.cvEvidence.replace(/\|/g, '/')} |`);
    });
    lines.push('');
  }

  if (a.questions.length) {
    lines.push(`## 4. Customised Interview Questions, Answer Guides & Scores`);
    a.questions.forEach((q, idx) => {
      lines.push(`\n### Q${idx + 1}. [${q.category} · ${q.difficulty}]${q.verifiedClaim ? ' (Claim Verification)' : ''}`);
      lines.push(`**Question:** ${q.question}`);
      lines.push(`**Linked To:** ${q.linkedTo}`);
      lines.push(`**Expected Answer Points (flexible wording):**`);
      q.expectedAnswerPoints.forEach((pt) => lines.push(`- ${pt}`));
      lines.push(`**Follow-Up Questions:** ${q.followUpQuestions.join(' | ')}`);
      lines.push(`**Evaluation Criteria:** Strong — ${q.evaluationCriteria.strong} | Acceptable — ${q.evaluationCriteria.acceptable} | Weak — ${q.evaluationCriteria.weak}`);
      lines.push(`**Interviewer Score:** ${q.interviewerScore !== null ? `${q.interviewerScore}/5` : 'Not scored'}`);
      lines.push(`**Interviewer Notes:** ${q.interviewerNote || 'No notes recorded.'}`);
    });
    lines.push('');
  }

  if (a.evaluation) {
    lines.push(`## 5. Structured Competency Evaluation`);
    lines.push(`- **Overall Score:** ${a.evaluation.overallWeightedScore}/100`);
    lines.push(`- **AI-Assisted Recommendation:** ${a.evaluation.recommendation}`);
    lines.push(`- **Rationale:** ${a.evaluation.recommendationRationale}`);
    lines.push('');
    lines.push(`| Competency | Score | Reasoning |`);
    lines.push(`| --- | ---: | --- |`);
    a.evaluation.competencies.forEach((c) => {
      const scoreStr = c.applicable ? `${c.score}/${c.maxScore}` : 'N/A';
      lines.push(`| ${c.competency} | ${scoreStr} | ${c.reasoning.replace(/\|/g, '/')} |`);
    });
    lines.push('');
    lines.push(`> ${a.evaluation.biasAndFairnessNote}`);
    lines.push('');
  }

  lines.push(`## 6. Authorised Human Hiring Decision`);
  lines.push(`- **Final Decision:** ${a.humanDecision.decision}`);
  lines.push(`- **Reviewer:** ${a.humanDecision.reviewerName || 'Not signed'}${a.humanDecision.reviewerTitle ? ` (${a.humanDecision.reviewerTitle})` : ''}`);
  lines.push(`- **Date:** ${a.humanDecision.decisionDate}`);
  lines.push(`- **Comments:** ${a.humanDecision.comments || '—'}`);

  return lines.join('\n');
}

export function downloadTextFile(content: string, filename: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
