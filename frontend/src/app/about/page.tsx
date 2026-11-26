import { Cpu, Database, Layers, ShieldCheck, Zap, GitBranch } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">
          Technical Architecture Whitepaper
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          System Design & Machine Learning Pipeline
        </h1>
        <p className="max-w-2xl mx-auto text-xs sm:text-sm text-gray-400 leading-relaxed">
          An architectural overview of how CineMatch AI transforms raw narrative metadata into
          sub-second, mathematically verified recommendations using NLP and Vector Spaces.
        </p>
      </div>

      {/* 4-Phase NLP Pipeline */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
          <Cpu className="w-5 h-5 text-violet-400" /> Natural Language Processing Pipeline
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-violet-400">Step 01</span>
            <h3 className="font-bold text-base text-white">Feature Aggregation & Tagging</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              We merge the TMDB 5,000 movies and credits datasets across 4,806 unique records.
              For each film, we construct a unified textual representation by concatenating:
            </p>
            <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
              <li>Full narrative synopsis (overview)</li>
              <li>Genre classification taxonomy</li>
              <li>Thematic keyword descriptors</li>
              <li>Top 3 billing cast actors</li>
              <li>Lead film director</li>
            </ul>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-violet-400">Step 02</span>
            <h3 className="font-bold text-base text-white">Entity Unification & Porter Stemming</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              To avoid spurious lexical overlaps, multi-word entities (such as &ldquo;James Cameron&rdquo;) are
              collapsed into single tokens (&ldquo;JamesCameron&rdquo;). We then apply NLTK&apos;s Porter Stemmer to
              reduce inflected words to morphological stems:
            </p>
            <div className="p-3 rounded-lg bg-gray-900/80 border border-gray-800 font-mono text-xs text-violet-300">
              [&quot;actions&quot;, &quot;acting&quot;, &quot;actor&quot;] &rarr; &quot;action&quot;
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-violet-400">Step 03</span>
            <h3 className="font-bold text-base text-white">5,000-D Count Vectorization</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Scikit-Learn&apos;s CountVectorizer builds a 5,000-dimensional sparse vocabulary across the
              corpus, removing standard English stop words:
            </p>
            <div className="p-3 rounded-lg bg-gray-900/80 border border-gray-800 font-mono text-xs text-cyan-300">
              Matrix Shape: 4,806 films &times; 5,000 terms
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-violet-400">Step 04</span>
            <h3 className="font-bold text-base text-white">Cosine Similarity Space</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Pairwise similarity is computed as the geometric cosine of the angle between two feature
              vectors in high-dimensional space:
            </p>
            <div className="p-3 rounded-lg bg-gray-900/80 border border-gray-800 font-mono text-xs text-emerald-300">
              Cosine(&theta;) = (A &middot; B) / (||A|| &times; ||B||)
            </div>
          </div>
        </div>
      </div>

      {/* Tech Stack Breakdown */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
          <Layers className="w-5 h-5 text-violet-400" /> Full-Stack Architecture
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
          <div className="glass-card p-5 rounded-xl space-y-2">
            <h4 className="font-bold text-sm text-white">Frontend</h4>
            <ul className="text-gray-400 space-y-1">
              <li>Next.js 16 (App Router)</li>
              <li>React 19 & TypeScript</li>
              <li>Tailwind CSS & Custom Glassmorphism</li>
              <li>Framer Motion Animations</li>
              <li>Lucide React Icons</li>
            </ul>
          </div>

          <div className="glass-card p-5 rounded-xl space-y-2">
            <h4 className="font-bold text-sm text-white">Backend</h4>
            <ul className="text-gray-400 space-y-1">
              <li>Python 3.14 & FastAPI</li>
              <li>Uvicorn ASGI Server</li>
              <li>Pandas & NumPy</li>
              <li>Scikit-Learn CountVectorizer</li>
              <li>NLTK Porter Stemmer</li>
            </ul>
          </div>

          <div className="glass-card p-5 rounded-xl space-y-2">
            <h4 className="font-bold text-sm text-white">Data & Persistence</h4>
            <ul className="text-gray-400 space-y-1">
              <li>TMDB 5000 Movies & Credits</li>
              <li>Precomputed Matrix Cache (.npz)</li>
              <li>SQLite via SQLAlchemy ORM</li>
              <li>TMDB API Poster & Trailer Caching</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Benchmarks Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-2xl bg-[#0c101d] border border-gray-800 text-center">
        <div>
          <div className="text-2xl font-black text-white">4,806</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">
            Films Indexed
          </div>
        </div>
        <div>
          <div className="text-2xl font-black text-violet-400">5,000</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">
            Feature Dimensions
          </div>
        </div>
        <div>
          <div className="text-2xl font-black text-cyan-400">&lt; 10ms</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">
            Query Response
          </div>
        </div>
        <div>
          <div className="text-2xl font-black text-emerald-400">100%</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">
            Authentic Math
          </div>
        </div>
      </div>
    </div>
  );
}
