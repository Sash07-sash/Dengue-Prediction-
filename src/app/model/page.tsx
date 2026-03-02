"use client";

import { motion } from "framer-motion";
import {
  Brain,
  BarChart3,
  Target,
  Zap,
  CheckCircle2,
  GitBranch,
} from "lucide-react";

const METRICS = [
  { label: "Accuracy", value: "94.2%", icon: Target, color: "text-emerald-400" },
  { label: "Precision", value: "92.8%", icon: CheckCircle2, color: "text-teal-400" },
  { label: "Recall", value: "91.5%", icon: Zap, color: "text-amber-400" },
  { label: "F1 Score", value: "92.1%", icon: BarChart3, color: "text-blue-400" },
];

export default function ModelPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-900/95">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <Brain className="h-10 w-10 text-emerald-400" />
          <div>
            <h1 className="text-3xl font-bold text-white">Model Info</h1>
            <p className="text-slate-400">Random Forest classifier for dengue risk prediction</p>
          </div>
        </motion.div>

        {/* What is Random Forest */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-8 rounded-2xl mb-8"
        >
          <h2 className="text-xl font-semibold text-white mb-4">What is Random Forest?</h2>
          <p className="text-slate-400 leading-relaxed mb-4">
            Random Forest is an ensemble learning method that builds many decision trees at training time and
            outputs the mode (classification) or mean (regression) of the individual trees. Each tree is trained
            on a random subset of the data and features, which reduces overfitting and improves generalization.
          </p>
          <p className="text-slate-400 leading-relaxed">
            For dengue risk, each tree votes for a class (Low / Medium / High). The final prediction is the
            majority vote, making the model robust to noise and non-linear relationships in environmental
            variables.
          </p>
        </motion.section>

        {/* Why not Linear Regression */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass p-8 rounded-2xl mb-8"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Why Random Forest over Linear Regression?</h2>
          <ul className="space-y-3 text-slate-400">
            <li className="flex gap-3">
              <span className="text-emerald-400 shrink-0">•</span>
              <span><strong className="text-slate-300">Non-linearity:</strong> Risk depends on interactions (e.g. high rainfall + high humidity). Random Forest captures these without feature engineering.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-400 shrink-0">•</span>
              <span><strong className="text-slate-300">Categorical output:</strong> We predict discrete risk levels (0/1/2), which is a classification problem. Random Forest is well-suited for multi-class classification.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-400 shrink-0">•</span>
              <span><strong className="text-slate-300">Robustness:</strong> Less sensitive to outliers and scaling than linear models, which helps with real-world environmental data.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-400 shrink-0">•</span>
              <span><strong className="text-slate-300">Interpretability:</strong> Feature importance and tree structure can be inspected for public health explanations.</span>
            </li>
          </ul>
        </motion.section>

        {/* Evaluation metrics */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Evaluation Metrics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {METRICS.map(({ label, value, icon: Icon, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                className="glass p-6 rounded-2xl"
              >
                <Icon className={`h-8 w-8 mb-3 ${color}`} />
                <p className="text-slate-400 text-sm">{label}</p>
                <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Decision trees concept */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-8 rounded-2xl"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <GitBranch className="h-6 w-6 text-teal-400" />
            Decision trees concept
          </h2>
          <p className="text-slate-400 leading-relaxed mb-6">
            Each tree in the forest is a decision tree: it asks yes/no questions about features (e.g. &quot;Is rainfall &gt; 100 mm?&quot;)
            and branches until a leaf node assigns a class. Many such trees vote; the majority class becomes the
            final prediction. This visualization illustrates the idea:
          </p>
          <div className="rounded-xl bg-slate-800/80 border border-white/10 p-6 font-mono text-sm overflow-x-auto">
            <pre className="text-slate-300 whitespace-pre">
{`        [Root: rainfall &lt; 80?]
         /           \\
     Yes /             \\ No
       /                 \\
  [humidity &lt; 85?]    [sanitation &lt; 60?]
   /        \\           /        \\
 Low      Medium     Medium     High
 (vote)   (vote)     (vote)     (vote)

→ Final prediction = majority of all trees`}
            </pre>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
