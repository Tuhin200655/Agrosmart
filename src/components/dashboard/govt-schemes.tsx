"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import React from "react";

const schemes = [
  {
    id: 1,
    title: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    description: "A government of India initiative in which all small and marginal farmers will get up to ₹6,000 per year as minimum income support.",
    link: "https://pmkisan.gov.in/",
  },
  {
    id: 2,
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    description: "The scheme provides insurance coverage and financial support to the farmers in the event of failure of any of the notified crop as a result of natural calamities, pests & diseases.",
    link: "https://pmfby.gov.in/",
  },
  {
    id: 3,
    title: "Kisan Credit Card (KCC)",
    description: "The KCC scheme aims at providing adequate and timely credit support from the banking system under a single window with flexible and simplified procedure to the farmers for their cultivation and other needs.",
    link: "https://www.sbi.co.in/web/agri-rural/agriculture-banking/crop-finance/kisan-credit-card",
  },
  {
    id: 4,
    title: "National Mission for Sustainable Agriculture (NMSA)",
    description: "NMSA has been formulated for enhancing agricultural productivity especially in rainfed areas focusing on integrated farming, water use efficiency, soil health management and synergizing resource conservation.",
    link: "https://nmsa.dac.gov.in/",
  },
];

export function GovtSchemes() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-muted-foreground" />
          Government Schemes & Advisories
        </CardTitle>
        <CardDescription>
          Stay updated with the latest agricultural programs and support for your region.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48 pr-4">
            <div className="space-y-4">
                {schemes.map((scheme, index) => (
                    <React.Fragment key={scheme.id}>
                        <div className="flex flex-col gap-2">
                            <p className="font-semibold">{scheme.title}</p>
                            <p className="text-sm text-muted-foreground">{scheme.description}</p>
                            <Button asChild variant="link" className="p-0 h-auto justify-start w-fit text-accent">
                                <Link href={scheme.link} target="_blank" rel="noopener noreferrer">
                                    Learn More <ExternalLink className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                        {index < schemes.length - 1 && <Separator />}
                    </React.Fragment>
                ))}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
