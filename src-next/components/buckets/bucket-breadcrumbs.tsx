'use client';

import { Card, CardContent } from '@/components/ui/card';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { HardDrive } from 'lucide-react';

type BreadcrumbItem = {
  name: string;
  path: string;
};

interface BucketBreadcrumbsProps {
  breadcrumbs: BreadcrumbItem[];
  onBackToBuckets: () => void;
  onBreadcrumbClick: (path: string) => void;
}

export function BucketBreadcrumbs({ 
  breadcrumbs, 
  onBackToBuckets, 
  onBreadcrumbClick 
}: BucketBreadcrumbsProps) {
  if (breadcrumbs.length === 0) return null;

  return (
    <Card>
      <CardContent className="pt-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink 
                href="#" 
                onClick={(e) => {
                  e.preventDefault();
                  onBackToBuckets();
                }}
              >
                <HardDrive className="h-4 w-4" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {index === breadcrumbs.length - 1 ? (
                    <BreadcrumbPage>{crumb.name}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink 
                      href="#" 
                      onClick={(e) => {
                        e.preventDefault();
                        onBreadcrumbClick(crumb.path);
                      }}
                    >
                      {crumb.name}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </div>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </CardContent>
    </Card>
  );
}
