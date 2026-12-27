"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Col, Row } from "react-bootstrap";
import { ArrowUpRight } from "lucide-react";

import { getTopicLabel } from "@/app/lib/reviewFollowUp";

type Resource = { title: string; link: string };

const guides: Resource[] = [
  { title: "Security deposits", link: "https://www.mass.gov/security-deposits" },
  { title: "Tenant rights", link: "https://www.mass.gov/info-details/tenant-rights" },
  {
    title: "Repairs and inspections",
    link: "https://www.masslegalhelp.org/housing-apartments-shelter/repairs-bad-conditions/getting-inspection",
  },
  { title: "Legal help finder", link: "https://www.masslegalservices.org/findlegalaid" },
];

// MassLegalHelp's own letters, the same files the answers cite.
const templates: Resource[] = [
  {
    title: "Repair Letter",
    link: "https://www.masslegalhelp.org/sites/default/files/2025-04/Form%209.Repair%20Letter%202025.pdf",
  },
  {
    title: "Security Deposit Demand Letter",
    link: "https://www.masslegalhelp.org/sites/default/files/2025-04/Form%206.Security%20Deposit%20DemandLtr%202025.pdf",
  },
];

const publisher = (link: string) => new URL(link).hostname.replace(/^www\./, "");

/**
 * The row is the link: a title, who publishes it, and the arrow that says it
 * leaves the site.
 */
function ResourceList({ id, title, items }: { id: string; title: string; items: Resource[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="feed-section-title">{title}</h2>
      <ul className="resources-list">
        {items.map((item) => (
          <li key={item.link}>
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="resources-row">
              <span className="resources-row-title">{item.title}</span>
              <span className="resources-row-source">{publisher(item.link)}</span>
              <ArrowUpRight size={20} aria-hidden="true"/>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ResourcesPage() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic") || "";

  return (
    <div className="resources-page">
      <section className="page-header-section">
        <h1 className="qa-page-title">Guides and templates</h1>
      </section>

      {topic && (
        <Link href={`/qa?scenario=${topic}`} className="btn-warm-outline resources-topic-link">
          Questions about {getTopicLabel(topic)}
        </Link>
      )}

      <Row className="gy-5 gx-lg-5">
        <Col lg={6}>
          <ResourceList id="resources-guides" title="Guides" items={guides}/>
        </Col>
        <Col lg={6}>
          <ResourceList id="resources-templates" title="Templates" items={templates}/>
        </Col>
      </Row>
    </div>
  );
}
