import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import type { SkillGroupItem } from '../types/portfolio';
import { AnimatedCounter } from './AnimatedCounter';
import { MaskedHeading } from './MaskedHeading';
import { SkillsMarquee } from './SkillsMarquee';

interface SkillsSectionProps {
  skillGroups: SkillGroupItem[];
  editMode: boolean;
  reducedMotion: boolean;
  onAddGroup: () => void;
  onEditGroup: (group: SkillGroupItem) => void;
  onDeleteGroup: (group: SkillGroupItem) => void;
  onReorderGroup: (index: number, direction: 'up' | 'down') => void;
}

export function SkillsSection({
  skillGroups,
  editMode,
  reducedMotion,
  onAddGroup,
  onEditGroup,
  onDeleteGroup,
  onReorderGroup,
}: SkillsSectionProps) {
  const flattenedSkills = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const group of skillGroups) {
      for (const item of group.items) {
        const clean = item.trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          list.push(clean);
        }
      }
    }
    return list;
  }, [skillGroups]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 sm:py-28 border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-baseline gap-4">
              <MaskedHeading
                id="skills-heading"
                reducedMotion={reducedMotion}
                className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]"
              >
                Skills
              </MaskedHeading>
              <span className="text-xs text-[#6B6B65]">
                <AnimatedCounter
                  value={flattenedSkills.length}
                  padZero
                  reducedMotion={reducedMotion}
                />{' '}
                technologies
              </span>
            </div>
            <p className="mt-3 text-base text-[#4B4B47] max-w-xl">
              Core technologies across backend architecture, frontend interfaces, deployment tooling, and future AI work.
            </p>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={onAddGroup}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add skill group
            </button>
          )}
        </div>

        <SkillsMarquee skills={flattenedSkills} reducedMotion={reducedMotion} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {skillGroups.map((group, index) => (
            <motion.div
              key={group.id}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.55,
                delay: reducedMotion ? 0 : index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-white border border-[#E5E3DA] rounded-xl p-6 flex flex-col"
            >
              <h3 className="font-display text-xl font-normal tracking-tight text-[#111111] pb-4 border-b border-[#E5E3DA]">
                {group.category}
              </h3>

              <ul className="mt-5 space-y-2.5 text-sm text-[#4B4B47] flex-1">
                {group.items.map((skill, idx) => (
                  <li key={`${group.id}-${idx}`} className="leading-snug">
                    {skill}
                  </li>
                ))}
              </ul>

              {editMode && (
                <div className="mt-6 pt-3 border-t border-dashed border-[#CFCCC0] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onReorderGroup(index, 'up')}
                      disabled={index === 0}
                      aria-label={`Move ${group.category} group earlier`}
                      className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorderGroup(index, 'down')}
                      disabled={index === skillGroups.length - 1}
                      aria-label={`Move ${group.category} group later`}
                      className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditGroup(group)}
                      aria-label={`Edit ${group.category} skills`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] border border-[#1D4ED8]/30 rounded hover:border-[#1D4ED8]"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGroup(group)}
                      aria-label={`Delete ${group.category} skill group`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#991B1B] border border-[#991B1B]/25 rounded hover:border-[#991B1B]"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
