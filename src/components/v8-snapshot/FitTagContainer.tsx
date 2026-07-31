import { useRef, type ReactNode } from "react";
import styled from "styled-components";
import { useFitTagCount } from "./useFitTagCount";

const Container = styled.div`
  min-width: 0;
`;

export function FitTagContainer({
  labels,
  children,
}: {
  labels: string[];
  children: (maxTags: number) => ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const maxTags = useFitTagCount(labels, containerRef);

  return <Container ref={containerRef}>{children(maxTags)}</Container>;
}
