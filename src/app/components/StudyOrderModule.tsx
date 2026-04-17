import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

interface Subject {
  name: string;
  hours: number;
  marks: number;
  efficiency: number;
  originalIndex: number;
}

interface SortStep {
  array: Subject[];
  comparing: [number, number] | null;
  swapped: boolean;
}

export function StudyOrderModule() {
  const [subjects, setSubjects] = useState<Subject[]>([
    { name: 'Math', hours: 5, marks: 90, efficiency: 0, originalIndex: 0 },
    { name: 'Physics', hours: 4, marks: 80, efficiency: 0, originalIndex: 1 },
    { name: 'Chemistry', hours: 3, marks: 70, efficiency: 0, originalIndex: 2 },
    { name: 'Biology', hours: 2, marks: 60, efficiency: 0, originalIndex: 3 },
  ]);
  const [sortedSubjects, setSortedSubjects] = useState<Subject[]>([]);
  const [sortSteps, setSortSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSorted, setIsSorted] = useState(false);

  // Calculate efficiency for all subjects
  const calculateEfficiency = () => {
    return subjects.map((subject, index) => ({
      ...subject,
      efficiency: subject.hours > 0 ? subject.marks / subject.hours : 0,
      originalIndex: index,
    }));
  };

  // Bubble sort with step tracking
  const generateSortSteps = (arr: Subject[]): SortStep[] => {
    const steps: SortStep[] = [];
    const array = [...arr];
    const n = array.length;

    steps.push({ array: [...array], comparing: null, swapped: false });

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        // Show comparison
        steps.push({ array: [...array], comparing: [j, j + 1], swapped: false });

        // Compare efficiency (descending order - highest efficiency first)
        if (array[j].efficiency < array[j + 1].efficiency) {
          // Swap
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          steps.push({ array: [...array], comparing: [j, j + 1], swapped: true });
        }
      }
    }

    // Final sorted state
    steps.push({ array: [...array], comparing: null, swapped: false });

    return steps;
  };

  // Initialize sorting
  const initializeSorting = () => {
    const withEfficiency = calculateEfficiency();
    const steps = generateSortSteps(withEfficiency);
    setSortSteps(steps);
    setSortedSubjects(withEfficiency);
    setCurrentStep(0);
    setIsSorted(false);
  };

  // Auto-animate
  useEffect(() => {
    if (!isAnimating || currentStep >= sortSteps.length - 1) {
      if (isAnimating && currentStep >= sortSteps.length - 1) {
        setIsAnimating(false);
        setIsSorted(true);
      }
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStep(currentStep + 1);
    }, 400);

    return () => clearTimeout(timer);
  }, [isAnimating, currentStep]);

  const handleNextStep = () => {
    if (currentStep < sortSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsSorted(true);
    }
  };

  const toggleAnimation = () => {
    if (currentStep >= sortSteps.length - 1) {
      initializeSorting();
    }
    setIsAnimating(!isAnimating);
  };

  const currentState = sortSteps[currentStep] || { array: sortedSubjects, comparing: null, swapped: false };
  const maxValue = Math.max(...subjects.map(s => Math.max(s.hours, s.marks, s.marks / (s.hours || 1))));

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Subjects</Label>
          {subjects.map((subject, index) => (
            <div key={index} className="flex gap-2 items-center">
              <Input
                placeholder="Subject"
                value={subject.name}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].name = e.target.value;
                  setSubjects(newSubjects);
                }}
                className="max-w-[150px]"
              />
              <Input
                type="number"
                placeholder="Hours"
                value={subject.hours}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].hours = Number(e.target.value);
                  setSubjects(newSubjects);
                }}
                className="max-w-[100px]"
              />
              <Input
                type="number"
                placeholder="Marks"
                value={subject.marks}
                onChange={(e) => {
                  const newSubjects = [...subjects];
                  newSubjects[index].marks = Number(e.target.value);
                  setSubjects(newSubjects);
                }}
                className="max-w-[100px]"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Button onClick={initializeSorting} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" />
            Calculate & Reset
          </Button>
          <Button onClick={handleNextStep} disabled={isAnimating || currentStep >= sortSteps.length - 1}>
            <SkipForward className="mr-2 h-4 w-4" />
            Next Step
          </Button>
          <Button onClick={toggleAnimation}>
            {isAnimating ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
            {isAnimating ? 'Pause' : currentStep >= sortSteps.length - 1 ? 'Restart' : 'Auto Run'}
          </Button>
        </div>
      </div>

      {/* Visualization */}
      {sortSteps.length > 0 && (
        <div className="space-y-6">
          {/* Bar Chart Comparison */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg text-purple-900">Visual Comparison</h3>
            <div className="space-y-6">
              {currentState.array.map((subject, index) => {
                const isComparing = currentState.comparing?.includes(index);
                const isSwapped = currentState.swapped && isComparing;

                return (
                  <div
                    key={`${subject.name}-${index}`}
                    className={`p-4 border rounded-lg transition-all duration-300 shadow-md ${
                      isComparing
                        ? isSwapped
                          ? 'border-red-300 bg-gradient-to-br from-red-50 to-orange-50 scale-105 shadow-lg'
                          : 'border-purple-300 bg-gradient-to-br from-purple-50 to-violet-50 scale-105 shadow-lg'
                        : 'border-purple-200 bg-white'
                    }`}
                  >
                    <div className="font-medium mb-2 text-purple-900">{subject.name}</div>
                    <div className="space-y-2">
                      {/* Hours Bar */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm w-20 text-purple-900">Hours:</span>
                        <div className="flex-1 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full h-6 relative overflow-hidden shadow-inner">
                          <div
                            className="bg-gradient-to-r from-blue-400 to-indigo-500 h-full transition-all duration-500 flex items-center justify-end px-2 rounded-full"
                            style={{ width: `${(subject.hours / maxValue) * 100}%` }}
                          >
                            <span className="text-white text-sm font-medium">{subject.hours}</span>
                          </div>
                        </div>
                      </div>

                      {/* Marks Bar */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm w-20 text-purple-900">Marks:</span>
                        <div className="flex-1 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full h-6 relative overflow-hidden shadow-inner">
                          <div
                            className="bg-gradient-to-r from-green-400 to-emerald-500 h-full transition-all duration-500 flex items-center justify-end px-2 rounded-full"
                            style={{ width: `${(subject.marks / maxValue) * 100}%` }}
                          >
                            <span className="text-white text-sm font-medium">{subject.marks}</span>
                          </div>
                        </div>
                      </div>

                      {/* Efficiency Bar */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm w-20 text-purple-900">Efficiency:</span>
                        <div className="flex-1 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full h-6 relative overflow-hidden shadow-inner">
                          <div
                            className="bg-gradient-to-r from-purple-400 to-pink-500 h-full transition-all duration-500 flex items-center justify-end px-2 rounded-full"
                            style={{ width: `${(subject.efficiency / maxValue) * 100}%` }}
                          >
                            <span className="text-white text-sm font-medium">
                              {subject.efficiency.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Step Explanation */}
          {currentState.comparing && (
            <div className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-300 rounded-lg shadow-md">
              <p className="font-medium text-purple-900">Current Step ({currentStep}/{sortSteps.length - 1}):</p>
              <p className="text-sm mt-1 text-purple-800">
                Comparing: <strong>{currentState.array[currentState.comparing[0]].name}</strong> (efficiency:{' '}
                {currentState.array[currentState.comparing[0]].efficiency.toFixed(2)}) vs{' '}
                <strong>{currentState.array[currentState.comparing[1]].name}</strong> (efficiency:{' '}
                {currentState.array[currentState.comparing[1]].efficiency.toFixed(2)})
              </p>
              {currentState.swapped ? (
                <p className="text-sm mt-1 text-red-600">↔️ Swapping positions (lower efficiency comes after)</p>
              ) : (
                <p className="text-sm mt-1 text-green-600">✓ No swap needed (already in correct order)</p>
              )}
            </div>
          )}

          {/* Results */}
          {isSorted && (
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-300 rounded-lg shadow-md">
              <p className="font-medium text-lg text-green-900">Optimal Study Order:</p>
              <ol className="mt-2 space-y-1 list-decimal list-inside">
                {currentState.array.map((subject, index) => (
                  <li key={index} className="text-sm text-green-800">
                    <strong>{subject.name}</strong> - {subject.hours} hours for {subject.marks} marks (Efficiency:{' '}
                    {subject.efficiency.toFixed(2)} marks/hour)
                  </li>
                ))}
              </ol>
              <p className="text-sm mt-3 text-green-700">
                Strategy: Study subjects with highest efficiency (marks per hour) first to maximize returns on time
                investment.
              </p>
              <p className="text-sm mt-1 text-green-700">
                Time Complexity: O(n²) using Bubble Sort where n = {subjects.length}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-4 text-sm flex-wrap bg-white/50 backdrop-blur-sm p-3 rounded-lg border border-purple-200">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-indigo-500 border border-blue-300 rounded shadow-sm"></div>
          <span className="text-purple-900">Hours Required</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 border border-green-300 rounded shadow-sm"></div>
          <span className="text-purple-900">Marks Potential</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-500 border border-purple-300 rounded shadow-sm"></div>
          <span className="text-purple-900">Efficiency (Marks/Hour)</span>
        </div>
      </div>
    </div>
  );
}
