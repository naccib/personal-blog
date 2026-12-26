import { SiteHeader } from '@/components/site-header'
import { latestPublished } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const latest = await latestPublished().catch(() => null)
  return (
    <div className="wrap">
      <SiteHeader current="about" />
      <main>
        <h1>
          A doctor who writes code<span className="stop">.</span>
        </h1>

        <p>
          I am a medical doctor and a developer. I trained in medicine, moved into software, and now work in medical AI,
          where the two meet.
        </p>

        <p>
          My work is cardiac imaging and getting diagnostic AI into the systems hospitals already run: DICOM SR, HL7,
          and the workflows around them. Building the model is a small part of it. Then comes validation, then the
          product, then integration, which is where most of the work and most of the risk sits.
        </p>

        <p>
          I write here about evidence and measurement in medical AI, and about the engineering behind it. Open to
          connecting with engineers and clinicians who care whether the numbers hold.
        </p>

        <div className="lower">
          <div className="links">
            <a href="https://github.com/naccib">GitHub</a>
            <a href="mailto:contact@galmeida.uk">contact@galmeida.uk</a>
          </div>
          {latest ? (
            <div className="latest">
              <span className="k">Latest</span>
              <a href={`/blog/${latest.slug}`}>{latest.title}</a>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
