import restaurantAfrica from './photos/restaurant-africa.webp';
import formationAfrica from './photos/formation-africa.webp';
import commerceAfrica from './photos/commerce-africa.webp';
import beauteAfrica from './photos/beaute-africa.webp';
import agricultureAfrica from './photos/agriculture-africa.webp';
import commerce from './photos/commerce.webp';
import restaurant from './photos/restaurant.webp';
import beaute from './photos/beaute.webp';
import sante from './photos/sante.webp';
import immobilier from './photos/immobilier.webp';
import formation from './photos/formation.webp';
import pharmacie from './photos/pharmacie.webp';
import hotellerie from './photos/hotellerie.webp';
import logistique from './photos/logistique.webp';
import agriculture from './photos/agriculture.webp';
import btp from './photos/btp.webp';
import garage from './photos/garage.webp';
import sport from './photos/sport.webp';
import evenementiel from './photos/evenementiel.webp';
import finance from './photos/finance.webp';
import ecommerce from './photos/ecommerce.webp';
import distribution from './photos/distribution.webp';

export const sectorPhotos: Record<string, typeof commerce> = {
  commerce, restaurant, beaute, sante, immobilier, formation, pharmacie, hotellerie, logistique, agriculture, btp, garage, sport, evenementiel, finance, ecommerce, distribution,
};

export const africaPhotos: Partial<typeof sectorPhotos> = {
  restaurant: restaurantAfrica,
  formation: formationAfrica,
  commerce: commerceAfrica,
  beaute: beauteAfrica,
  agriculture: agricultureAfrica,
};
