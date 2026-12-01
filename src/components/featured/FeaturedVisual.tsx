import React from 'react';
import { FeaturedProject } from '../../data/featuredProjects';
import { SynoHubLaptop } from './visuals/SynoHubLaptop';
import { FleetLaptop } from './visuals/FleetLaptop';
import { WhatsAppPhone } from './visuals/WhatsAppPhone';
import { PriceChartCard } from './visuals/PriceChartCard';
import { TomatoDetectCard } from './visuals/TomatoDetectCard';
import { AttritionLaptop } from './visuals/AttritionLaptop';

export const FeaturedVisual: React.FC<{ project: FeaturedProject }> = ({ project }) => {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={`${project.title} preview`}
        className="fw-custom-visual-img"
      />
    );
  }

  switch (project.visual) {
    case 'synohub-laptop':
      return <SynoHubLaptop />;
    case 'fleet-laptop':
      return <FleetLaptop />;
    case 'whatsapp-phone':
      return <WhatsAppPhone />;
    case 'price-chart':
      return <PriceChartCard />;
    case 'tomato-detect':
      return <TomatoDetectCard />;
    case 'attrition-laptop':
      return <AttritionLaptop />;
  }
};
