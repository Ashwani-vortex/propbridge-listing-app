import React from 'react';
import ProjectCard from '../projects/ProjectCard';

export default function MinimalProjectCard(props) {
  return <ProjectCard {...props} showActions={false} />;
}
