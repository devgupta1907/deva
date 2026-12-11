export default function MePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:px-12 md:py-24">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
        Hi, I'm Dev.
      </h1>

      <div className="mt-8 space-y-6 text-lg leading-relaxed text-white/80">
        <p>
          I am a developer with a strong interest in backend engineering and AI. 
          I love developing LLM-powered tools, and enjoy building things that are 
          practical and genuinely useful.
        </p>
        <p>
          Alongside, I'm pursuing BS in Data Science and Applications
          at IIT Madras.
        </p>
      </div>

      

      <div className="mt-16 rounded-3xl bg-surface p-8 shadow-neu-raised sm:p-10">
        <h2 className="text-2xl font-semibold text-white/90">
          Let's connect
        </h2>
        <p className="mt-4 text-white/70">
          If you're working on something interesting in AI tooling, or developer 
          infrastructure, let's connect. I'm always up for a good conversation.
        </p>
        
        <div className="mt-8">
          <a 
            href="mailto:contact@example.com" 
            className="inline-block rounded-xl bg-surface px-8 py-3 font-medium text-white/90 shadow-neu-raised transition-all hover:text-white active:shadow-neu-inset"
          >
            Say Hello
          </a>
        </div>
      </div>

      
    </section>
  );
}