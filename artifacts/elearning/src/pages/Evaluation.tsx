import { useRoute, Link } from "wouter";
import { useGetEvaluation, useSubmitAttempt, useListMyAttempts } from "@workspace/api-client-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, XCircle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function Evaluation() {
  const [, params] = useRoute("/evaluations/:id");
  const evaluationId = parseInt(params?.id || "0");

  const { data: evaluation, isLoading } = useGetEvaluation(evaluationId, { query: { enabled: !!evaluationId }});
  const { data: attempts, refetch: refetchAttempts } = useListMyAttempts(evaluationId, { query: { enabled: !!evaluationId }});
  
  const { mutate: submit, isPending } = useSubmitAttempt({
    mutation: {
      onSuccess: () => refetchAttempts()
    }
  });

  const [answers, setAnswers] = useState<Record<number, number>>({});
  
  // If user already took it and passed, show results. 
  // For simplicity, we just look at the most recent attempt.
  const latestAttempt = attempts?.[attempts.length - 1];
  const hasPassed = attempts?.some(a => a.passed);

  if (isLoading) return <div className="p-12 text-center text-primary font-bold animate-pulse">Loading evaluation...</div>;
  if (!evaluation) return <div className="p-12 text-center text-destructive">Evaluation not found.</div>;

  const handleSelect = (questionId: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    const formattedAnswers = Object.entries(answers).map(([qId, oIdx]) => ({
      questionId: parseInt(qId),
      selectedOptionIndex: oIdx
    }));
    // Must answer all questions
    if (formattedAnswers.length < evaluation.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    submit({ evaluationId, data: { answers: formattedAnswers } });
  };

  const allAnswered = Object.keys(answers).length === evaluation.questions.length && evaluation.questions.length > 0;
  const progressPercent = evaluation.questions.length > 0 ? (Object.keys(answers).length / evaluation.questions.length) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <Link href={`/courses/${evaluation.courseId}`} className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Course
      </Link>

      <div className="bg-primary text-primary-foreground p-8 md:p-12 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Trophy className="w-48 h-48" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-extrabold font-display leading-tight mb-3">
            {evaluation.title}
          </h1>
          <p className="text-primary-foreground/80 max-w-xl text-lg">
            {evaluation.description || "Complete this evaluation to verify your understanding of the material."}
          </p>
          <div className="mt-6 flex gap-4">
            <span className="px-3 py-1 bg-black/20 rounded-lg text-sm font-bold">
              Passing Score: {evaluation.passingScore || 70}%
            </span>
            <span className="px-3 py-1 bg-black/20 rounded-lg text-sm font-bold">
              {evaluation.questions.length} Questions
            </span>
          </div>
        </div>
      </div>

      {latestAttempt ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="border-2 border-border/50 shadow-xl overflow-hidden">
            <div className={`p-8 text-center ${latestAttempt.passed ? 'bg-accent/10' : 'bg-destructive/10'}`}>
              <div className="inline-flex justify-center items-center h-20 w-20 rounded-full mb-4 shadow-inner">
                {latestAttempt.passed ? (
                  <CheckCircle2 className="h-12 w-12 text-accent" />
                ) : (
                  <XCircle className="h-12 w-12 text-destructive" />
                )}
              </div>
              <h2 className="text-3xl font-extrabold font-display mb-2 text-foreground">
                {latestAttempt.passed ? "Congratulations! You Passed." : "Keep Trying. You Did Not Pass."}
              </h2>
              <p className="text-muted-foreground text-lg mb-6">
                You scored <span className="font-bold text-foreground">{latestAttempt.score}</span> out of {latestAttempt.totalQuestions}.
              </p>
              
              {!latestAttempt.passed && (
                <Button onClick={() => setAnswers({})} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 h-12 rounded-xl shadow-lg">
                  Retake Evaluation
                </Button>
              )}
            </div>
          </Card>
        </motion.div>
      ) : (
        <div className="space-y-8">
          <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-4 border-b border-border/50 -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex justify-between text-sm font-bold text-muted-foreground mb-2">
              <span>Progress</span>
              <span className="text-primary">{Math.round(progressPercent)}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" indicatorClassName="bg-accent" />
          </div>

          <div className="space-y-6">
            {evaluation.questions.map((q, qIndex) => (
              <Card key={q.id} className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 md:p-8">
                  <h3 className="text-lg font-bold font-display text-foreground mb-6">
                    <span className="text-primary/50 mr-2">{qIndex + 1}.</span> 
                    {q.questionText}
                  </h3>
                  <div className="space-y-3">
                    {q.options.map((opt, oIndex) => {
                      const isSelected = answers[q.id] === oIndex;
                      return (
                        <label 
                          key={oIndex} 
                          className={`
                            flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
                            ${isSelected 
                              ? "border-primary bg-primary/5 shadow-inner" 
                              : "border-border/60 hover:border-primary/30 hover:bg-muted/50"}
                          `}
                        >
                          <div className={`
                            h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0
                            ${isSelected ? "border-primary" : "border-muted-foreground/30"}
                          `}>
                            {isSelected && <div className="h-3 w-3 rounded-full bg-primary" />}
                          </div>
                          <span className={`text-base font-medium ${isSelected ? "text-primary" : "text-foreground/80"}`}>{opt}</span>
                          <input 
                            type="radio" 
                            name={`question-${q.id}`} 
                            className="sr-only"
                            checked={isSelected}
                            onChange={() => handleSelect(q.id, oIndex)}
                          />
                        </label>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-end pt-6 pb-12 border-t border-border/50">
            <Button 
              size="lg" 
              onClick={handleSubmit}
              disabled={isPending || !allAnswered}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-extrabold h-14 px-12 rounded-xl shadow-xl shadow-accent/20 transition-all hover:-translate-y-0.5"
            >
              {isPending ? "Submitting..." : "Submit Answers"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
