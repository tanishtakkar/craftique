export interface CaseStudyMetric {
  label: string;
  value: string;
  change?: string;
}

export interface CaseStudyItem {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  subtitle?: string;
  category?: string;
  client?: string;
  year?: string;
  location?: string;
  image: string;
  summary?: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  tags?: string[];
  metrics?: CaseStudyMetric[];
  accentColor?: string;
}

export interface CaseStudyFlipStackProps {
  heading?: string;
  endLabel?: string;
  items?: CaseStudyItem[];
  initialIndex?: number;
  onIndexChange?: (index: number, item: CaseStudyItem) => void;
  onFlip?: (isFlipped: boolean, item: CaseStudyItem) => void;
  className?: string;
  cardClassName?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
}
