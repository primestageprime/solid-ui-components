// PhraseText: which words of a sentence are the name of a thing. The names are made up.
import type { Component } from "solid-js";
import { CardSurface } from "../../src/components/Surface";
import { SettingsPageStack } from "../../src/components/Layout";
import { PhraseText, named, phrase, phraseList } from "../../src/components/PhraseText";
import { MutedBody, SectionTitle, TextBody, TextSublabel } from "../../src/components/Text";

const [jobs, scenario] = [named("More ordinary jobs: starts from 2027-04-01"), named("Win a big job")];
const long = named("Crew raise 5% from Jun 1, 2027, for the crew leads and the two apprentices who joined in the spring of last year");

export const PhraseTextShowcase: Component = () => (
  <SettingsPageStack>
    <SectionTitle>PhraseText</SectionTitle>
    <MutedBody>A name can hold any words, so the sentence shows where it begins and ends.</MutedBody>
    <CardSurface>
      <SettingsPageStack>
        <TextBody><PhraseText of={phrase`${jobs} has nothing to change in ${scenario}.`} /></TextBody>
        <TextSublabel><PhraseText of={phrase`At a smaller size: ${jobs} is in ${phraseList([scenario, named("Lean year"), named("Hiring")])}.`} /></TextSublabel>
        <TextBody><PhraseText of={phrase`A long name keeps its edges when it wraps: ${long} is in ${scenario}.`} /></TextBody>
        <TextBody><PhraseText of="A plain sentence stays plain." /></TextBody>
      </SettingsPageStack>
    </CardSurface>
  </SettingsPageStack>
);
