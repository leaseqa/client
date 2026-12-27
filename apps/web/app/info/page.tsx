"use client";

import { ArrowUpRight } from "lucide-react";

const team = [
  { names: ["Xintao Hu"], role: "Product" },
  { names: ["Chenyan Jia", "Dan Jackson"], role: "Advisor" },
  { names: ["Eric Lai"], role: "Full-stack" },
  { names: ["Zhihao Qian", "Tianze Li"], role: "Research" },
];

export default function InfoPage() {
  return (
    <div className="info-page">
      <section className="page-header-section">
        <h1 className="qa-page-title">About</h1>
      </section>

      <ul className="info-rows">
        {team.map((member) => (
          <li className="info-row" key={member.role}>
            <span className="info-role-pill">{member.role}</span>
            <span className="info-row-value">
              {member.names.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </span>
          </li>
        ))}
        <li>
          <a
            href="https://github.com/leaseqa"
            target="_blank"
            rel="noreferrer"
            className="info-row"
          >
            <span className="info-role-pill">Source code</span>
            <span className="info-row-value">
              GitHub
              <ArrowUpRight size={24} aria-hidden="true"/>
            </span>
          </a>
        </li>
      </ul>
    </div>
  );
}
