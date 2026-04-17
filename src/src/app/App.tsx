import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { KnapsackModule } from './components/KnapsackModule';
import { LCSModule } from './components/LCSModule';
import { StudyOrderModule } from './components/StudyOrderModule';
import { BookOpen, FileText, TrendingUp } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 py-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Student Life Optimization System
          </h1>
          <p className="text-neutral-700">
            Interactive Dynamic Programming Visualizations for Academic Success
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="knapsack" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="knapsack" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Study Time Optimizer
            </TabsTrigger>
            <TabsTrigger value="lcs" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notes Similarity
            </TabsTrigger>
            <TabsTrigger value="order" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Study Order
            </TabsTrigger>
          </TabsList>

          {/* Knapsack Module */}
          <TabsContent value="knapsack" className="space-y-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6 shadow-lg">
              <div className="space-y-2 mb-6">
                <h2 className="text-2xl font-semibold text-blue-900">0/1 Knapsack Problem</h2>
                <p className="text-sm text-blue-700">
                  Maximize marks by optimally selecting subjects within available study time using Dynamic Programming
                </p>
              </div>
              <KnapsackModule />
            </div>
          </TabsContent>

          {/* LCS Module */}
          <TabsContent value="lcs" className="space-y-4">
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-lg border border-pink-200 p-6 shadow-lg">
              <div className="space-y-2 mb-6">
                <h2 className="text-2xl font-semibold text-pink-900">Longest Common Subsequence</h2>
                <p className="text-sm text-pink-700">
                  Compare notes similarity by finding the longest matching character sequence using Dynamic Programming
                </p>
              </div>
              <LCSModule />
            </div>
          </TabsContent>

          {/* Study Order Module */}
          <TabsContent value="order" className="space-y-4">
            <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg border border-purple-200 p-6 shadow-lg">
              <div className="space-y-2 mb-6">
                <h2 className="text-2xl font-semibold text-purple-900">Study Order Optimization</h2>
                <p className="text-sm text-purple-700">
                  Determine the best study sequence by sorting subjects based on efficiency ratio (marks per hour)
                </p>
              </div>
              <StudyOrderModule />
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center text-sm text-neutral-600 py-6 border-t border-purple-200 bg-white/50 backdrop-blur-sm rounded-lg">
          <p>Interactive algorithm visualizations built with React • Step through DP computations in real-time</p>
        </div>
      </div>
    </div>
  );
}