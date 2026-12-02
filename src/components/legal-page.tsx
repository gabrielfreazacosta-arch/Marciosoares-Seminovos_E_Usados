import { Container } from "@/components/container";
import { PageBanner } from "@/components/page-banner";
import { LEGAL_UPDATED_AT, companyLines } from "@/lib/legal";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  table?: { caption: string; head: string[]; rows: string[][] };
  showCompany?: boolean;
};

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro?: string;
  sections: LegalSection[];
};

function CompanyDetails() {
  const lines = companyLines();
  return (
    <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
      {lines.map((line) => (
        <div key={line.label} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:justify-between sm:gap-6">
          <dt className="text-muted">{line.label}</dt>
          <dd className="font-semibold text-navy sm:text-right">{line.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LegalPage({ eyebrow, title, intro, sections }: LegalPageProps) {
  return (
    <>
      <PageBanner eyebrow={eyebrow} title={title} description={intro} />
      <section className="py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-sm text-muted">Última atualização: {LEGAL_UPDATED_AT}</p>
            <div className="mt-6 space-y-9">
              {sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-xl font-bold text-navy">{section.heading}</h2>
                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph} className="mt-3 text-base leading-relaxed text-muted">
                      {paragraph}
                    </p>
                  ))}
                  {section.items ? (
                    <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {section.table ? (
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
                      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                        <caption className="sr-only">{section.table.caption}</caption>
                        <thead className="bg-surface text-navy">
                          <tr>
                            {section.table.head.map((cell) => (
                              <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                                {cell}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {section.table.rows.map((row) => (
                            <tr key={row[0]}>
                              {row.map((cell, index) =>
                                index === 0 ? (
                                  <th key={index} scope="row" className="px-4 py-3 font-semibold text-navy">
                                    {cell}
                                  </th>
                                ) : (
                                  <td key={index} className="px-4 py-3 text-muted">
                                    {cell}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  {section.showCompany ? <CompanyDetails /> : null}
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}