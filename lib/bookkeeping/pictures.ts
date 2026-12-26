// Photos of the bookkeeping industry pages. The files live in public/images/industries
// (where each came from: SOURCES.txt there). Names: <industry slug>-hero.jpg for the big picture
// and <industry slug>-1/2/3.jpg for the three cards, in the order the cards are written.

const FOLDER = '/images/industries';

/** The picture of an industry's card under "Who we help". The page's own hero picture is in /images/hero. */
export function industryHeroPicture(slug: string) {
  return `${FOLDER}/${slug}-hero.jpg`;
}

/** The picture of an industry page's nth card (0 is the first card). Cards beyond the third have no photo. */
export function industryCardPicture(slug: string, index: number) {
  return index >= 0 && index < 3 ? `${FOLDER}/${slug}-${index + 1}.jpg` : undefined;
}

/** The side picture of the bookkeeping assessment. */
export const ASSESSMENT_PICTURE = `${FOLDER}/assessment.jpg`;
