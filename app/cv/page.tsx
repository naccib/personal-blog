import type { Metadata } from 'next'
import { SiteHeader, SiteFoot } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'CV',
  description: 'Guilherme Almeida — physician, software engineer, clinical AI: education, publications, presentations and experience.',
  alternates: { canonical: '/cv' },
  openGraph: {
    type: 'profile',
    siteName: 'Guilherme Almeida',
    locale: 'en_GB',
    url: '/cv',
    title: 'CV — Guilherme Almeida',
    description: 'Physician, software engineer, clinical AI.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Guilherme Almeida — CV' }],
  },
  twitter: { card: 'summary_large_image', title: 'CV — Guilherme Almeida', description: 'Physician, software engineer, clinical AI.', images: ['/og.png'] },
}

export default function CVPage() {
  return (
    <div className="wrap">
      <SiteHeader current="cv" />
      <main className="cv">
        <h1>
          Guilherme Almeida<span className="stop">.</span>
        </h1>
        <p className="cv-role">Physician · Software Engineer · Clinical AI</p>
        <p className="cv-meta">London, United Kingdom · contact@galmeida.uk · 07586 182931</p>
        <div className="cv-actions">
          <a href="/cv.pdf" download>
            Download PDF
          </a>
          <a href="mailto:contact@galmeida.uk">Email</a>
        </div>

        <section>
          <h2>Profile</h2>
          <p>
            Medical doctor who moved to the United Kingdom to pursue a career in clinical artificial intelligence. While
            GMC registration is in progress, working as Lead Software Engineer at MyCardium on a regulated
            echocardiographic AI product. Combines medical training with a long track record in software engineering,
            starting with an augmented-reality neurosurgery platform built as a medical student.
          </p>
        </section>

        <section>
          <h2>Education</h2>
          <div className="entry">
            <b>Bachelor of Medicine</b> · 2019–2025
            <br />
            <span className="where">
              Universidade Federal de Sergipe, Brazil · six-year primary medical qualification
            </span>
          </div>
          <ul>
            <li>Clerkship mean 8.6/10 · top 5% of cohort</li>
            <li>Thesis 8.9/10 · top 2% of cohort</li>
            <li>Course mean 10/10 · top 10% of cohort</li>
          </ul>
          <table className="grade-table">
            <tbody>
              <tr>
                <td>Family &amp; Community Medicine</td>
                <td>9.5</td>
              </tr>
              <tr>
                <td>Internal Medicine</td>
                <td>9.3</td>
              </tr>
              <tr>
                <td>Obstetrics &amp; Gynaecology</td>
                <td>9.2</td>
              </tr>
              <tr>
                <td>Paediatrics</td>
                <td>9.0</td>
              </tr>
              <tr>
                <td>Elective clerkship</td>
                <td>9.0</td>
              </tr>
            </tbody>
          </table>
          <p className="cv-small" style={{ marginTop: '0.7em' }}>
            Brazilian 0–10 scale; unweighted means of final module grades, averaged across both rotations where a
            clerkship was taken twice. Full transcript available on request.
          </p>
        </section>

        <section>
          <h2>Clinical trial management</h2>
          <div className="entry">
            <b>The FEATHER Study</b> · 2025–present
            <br />
            <span className="where">Lead Author &amp; Clinical Statistician · Imperial College London / NHLI</span>
            <ul>
              <li>
                Presented as a <b>Late-Breaking Clinical Trial</b> at <b>EACVI 2025</b>, the annual congress of the
                European Association of Cardiovascular Imaging.
              </li>
              <li>
                Primary manuscript in press at <i>Heart</i> (BMJ), 2026.
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Software engineering</h2>
          <div className="entry">
            <b>Lead Software Engineer</b> · 2025–present
            <br />
            <span className="where">MyCardium · Echocardiographic AI</span>
            <ul>
              <li>
                Lead software engineer for a clinical AI product for echocardiography, working in parallel with the
                process of continuing my clinical career in the UK.
              </li>
              <li>
                Extensive hands-on experience curating clinical imaging data and training models with industry-standard
                tools (PyTorch).
              </li>
              <li>
                Real-world experience taking clinical AI beyond development: validation with global regulatory
                stakeholders (FDA, CE marking) and deep integration with the wider healthcare-industry ecosystem.
              </li>
            </ul>
          </div>
          <div className="entry">
            <b>Founder &amp; Developer, NeuroKeypoint AR</b> · 2020–present
            <br />
            <span className="where">Augmented-reality platform for image-guided neurosurgery</span>
            <ul>
              <li>
                Designed and built, during the second year of medical school, an iPhone-based augmented-reality platform
                for image-guided neurosurgery.
              </li>
              <li>
                Offers an alternative to conventional neuronavigation systems, whose cost is prohibitive for most
                hospitals in Brazil.
              </li>
              <li>Used in 80 patients in a research setting.</li>
              <li>
                Demonstration video: <a href="https://vimeo.com/808289420">vimeo.com/808289420</a>
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Publications</h2>
          <ol>
            <li>
              <b>de Almeida AGC</b>, Fernandes de Oliveira Santos B, Oliveira JLM. A neuronavigation system using a
              mobile augmented reality solution. <i>World Neurosurg</i> 2022; 167: e1261–e1267.
            </li>
            <li>
              <b>Almeida G</b>, Rajendra S, Chawla S, Jevsikov J, Zolgharni M, Sutaria N, Shun-Shin MJ, Menacho Medina
              K, Francis DP. Feasibility and effectiveness of AI in testing for heart failure on echocardiograms in
              newly referred community outpatients (FEATHER). <i>Heart</i> 2026; in press.
            </li>
            <li>
              Moraes de Oliveira G, Zotter S, Tao B, Silva ABND, Mascarenhas M, B G Leite C, <b>Almeida G</b>, Mansur N,
              Medina G. Artificial intelligence demonstrates comparable diagnostic accuracy to radiologists for anterior
              cruciate ligament tears on MRI: a systematic review and meta-analysis. <i>Knee Surg Sports Traumatol Arthrosc</i>{' '}
              2026; 34: 3816–3828.
            </li>
            <li>
              Di Cosmo L, Colella FE, Łajczak P, Schifino E, Cuervo SN, El Choueiri J, Centini FR, Pellicanò F, Łajczak
              A, Mazzapicchi E, Schiariti MP, <b>de Almeida AGC</b>, Zaed I, Santos BFO. Factors predicting MRI glioma
              segmentation accuracy in deep learning models: a systematic review and meta-analysis.{' '}
              <i>J Neuroradiol</i> 2026; 53: 101562.
            </li>
            <li>
              Barbosa LM, Mazetto R, Defante MLR, Antunes VLJ, Oliveira VMR, Cavalcante D, Feitoza LPGC, Queiroz I,
              Ferreira ALC, <b>Almeida G</b>, Bulhões E, Nunes MDCP, Scanavacca MI, Darrieux F, Brugada J. A systematic
              review and meta-analysis of artificial intelligence ECGs performance in the diagnosis of Brugada
              syndrome. <i>J Interv Card Electrophysiol</i> 2026; 69: 25–34.
            </li>
            <li>
              Santos ES, Kuhn GDC, <b>de Almeida AGC</b>, Pimentel JVA, Figueiredo Neto NV, Tavares LRDS, Dos Santos BLL,
              Aragão ABL, Pereira BCA, Ferreira CDS, Silva WMLE, Cardiogenetics Research Group of Sergipe, Melo EV,
              Tavares IDS, Sousa ACS, Oliveira JLM. Genetic, clinical, and sociodemographic profile of individuals with
              diagnosis or family history of hypertrophic cardiomyopathy: insights from a prospective cohort.{' '}
              <i>Genes (Basel)</i> 2025; 16: 1100.
            </li>
            <li>
              Petraco R, Bahl R, <b>Almeida G</b>, Bandeira D, Seligman H, Alloula A, Demuyakor A, Lansky AJ, Johnson T,
              Francis D, Mintz GS, Shun-Shin M, Chamié D. Can AI capture and quantify clinical expertise? Implications
              for intracoronary imaging in percutaneous coronary intervention. <i>J Soc Cardiovasc Angiogr Interv</i>{' '}
              2025; 4: 102523.
            </li>
          </ol>
        </section>

        <section>
          <h2>Presentations</h2>
          <ol>
            <li>
              <b>Almeida G</b>, Chawla S, Ng TSJ, Stowell C, Jevsikov J, Manisty C, Zolgharni M, Shun-Shin M, Francis
              DP. Origin of apparently-improved measurement error with artificial intelligence in echocardiography. ESC
              Congress 2026. <i>Eur Heart J</i> 2026; 47(Suppl 1): ehag785.006.
            </li>
            <li>
              Chawla S, <b>Almeida G</b>, Ng TSJ, Stowell C, Jevsikov J, Manisty C, Zolgharni M, Shun-Shin M, Francis DP.
              Utility of multi-expert approach for validation of AI in echocardiography. ESC Congress 2026.{' '}
              <i>Eur Heart J</i> 2026; 47(Suppl 1): ehag785.007.
            </li>
            <li>
              Ng T, Julea M, Jevsikov J, Stowell C, <b>Almeida G</b>, Zolgharni M, Francis DP, Shun-Shin MJ. What modifies
              the rate of aortic dilatation? Using AI to analyse and interpret a decade of echocardiographic images from
              three hospital surveillance clinics. ESC Congress 2026. <i>Eur Heart J</i> 2026; 47(Suppl 1): ehag785.371.
            </li>
            <li>
              <b>Almeida G</b>, Rajendra S, Chawla S, Jevsikov J, Zolgharni M, Sutaria N, Shun-Shin MJ, Menacho Medina K,
              Francis DP. Feasibility and effectiveness of AI in testing for heart failure on echocardiograms in newly
              referred community outpatients (FEATHER). Late-Breaking Clinical Trial, EACVI 2025, Vienna. Manuscript in
              press, <i>Heart</i>.
            </li>
            <li>
              Zahid A, Bahl R, Rajkumar C, Gustavo D, Ahmed-Jushuf F, Foley M, <b>Almeida G</b>, Al-Lamee R, Francis D,
              Sen S, De Waard G, Echavarria-Pinto M, Chamié D, Shun-Shin M, Petraco R. Automatic quantification of
              pressure waveform damping during cardiac catheterisation using artificial intelligence. BCS Annual
              Conference 2024. <i>Heart</i> 2024; 110(Suppl 3): A41–A42.
            </li>
            <li>
              <b>Cunha De Almeida A</b>, Stowell CC, Howard JP, Ng T, Cole GD, Bhattacharyya S, Sehmi J, Alzetani M,
              Demetrescu CD, Singh A, Mangion K, Rajani R, Rana BS, Francis DP, Shun-Shin MJ. Which echocardiographic
              measure of longitudinal function is most informative? ESC Congress 2024. <i>Eur Heart J</i> 2024; 45(Suppl
              1): ehae666.040.
            </li>
            <li>
              Bahl R, Zahid A, Gustavo D, <b>Almeida G</b>, Rajkumar C, Ahmed-Jushuf F, Foley M, De Waard G,
              Echavarria-Pinto M, Sen S, Al-Lamee R, Francis D, Chamie D, Shun-Shin MJ, Petraco R. Automatic
              quantification of pressure waveform damping during cardiac catheterisation using artificial intelligence.
              ESC Congress 2024. <i>Eur Heart J</i> 2024; 45(Suppl 1): ehae666.2330.
            </li>
          </ol>
        </section>

        <section>
          <h2>References</h2>
          <div className="entry">
            <b>Dr Bruno Fernandes</b> · Neurosurgeon, <span className="where">Universidade Federal de São Paulo</span>
          </div>
          <div className="entry">
            <b>Prof Charlotte Manisty</b> · Professor of Cardiology,{' '}
            <span className="where">University College London</span>
          </div>
          <div className="entry">
            <b>Dr Ricardo Petraco</b> · Consultant Cardiologist, <span className="where">Wycombe Hospital</span>
          </div>
          <div className="entry">
            <b>Prof James Moon</b> · Chief Executive Officer, <span className="where">MyCardium AI Ltd</span>
          </div>
          <p className="cv-small">Contact details for referees are in the PDF.</p>
        </section>

        <div className="post-foot">
          <a href="/cv.pdf" download>
            Download PDF
          </a>
        </div>
      </main>
      <SiteFoot />
    </div>
  )
}
