/**
 * What the two explorers can do, each shown with a real example.
 */

import { ClimbStory } from './ClimbStory';
import { CoralStory } from './CoralStory';
import { Explorers } from './Explorers';
import { FamousNumbers } from './FamousNumbers';
import { FriendsStory } from './FriendsStory';
import { RaceStory } from './RaceStory';
import { RuleStory } from './RuleStory';

export default function Stories({ n }: { n: number }) {
  return (
    <>
      <RaceStory n={n} />
      <CoralStory />
      <RuleStory />
      <FriendsStory />
      <ClimbStory />
      <FamousNumbers />
      <Explorers />
    </>
  );
}
