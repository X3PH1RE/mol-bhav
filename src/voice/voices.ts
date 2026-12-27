import type { StallId } from '@/engine/types'
import type { Lang } from './lang'

type Cast = Record<StallId | 'phrases' | 'aunty', string>

/**
 * Who speaks which lines. Chosen from the catalogue; still to be confirmed by ear.
 * Some languages have few voices, so one person takes two parts. Aunty may share with a seller, because they never
 * speak the same language in one game.
 */
const VOICES: Record<Lang, Cast> = {
  hi: {
    morning: 'mohit_hi_conversational',
    noon: 'roopa_hi_market',
    phrases: 'ritu_hi_conversation',
    aunty: 'roopa_hi_conversational',
  },
  en: {
    morning: 'dev_en_conversational',
    noon: 'sanchita_en_market',
    phrases: 'simran_en_conversation',
    aunty: 'aparna_en_companion',
  },
  kn: {
    morning: 'chetan_kn_conversation',
    noon: 'sahana_kn_customer',
    phrases: 'chaitra_kn_conversation',
    aunty: 'suchitra_kn_narration',
  },
  ta: {
    morning: 'arun_ta_customer',
    noon: 'nila_ta_customer',
    phrases: 'thenmozhi_ta_customer',
    aunty: 'meenakshi_ta_narration',
  },
  te: {
    morning: 'srinath_te_customer',
    noon: 'bindu_te_customer',
    phrases: 'pooja_te_conversation',
    aunty: 'kavitha_te_conversation',
  },
  ml: {
    morning: 'sreejith_ml_customer',
    noon: 'nimisha_ml_companion',
    phrases: 'anagha_ml_companion',
    aunty: 'anagha_ml_companion',
  },
  bn: {
    morning: 'arnab_bn_conversation',
    noon: 'roopa_bn_conversational',
    phrases: 'roopa_bn_conversational',
    aunty: 'roopa_bn_conversational',
  },
  mr: {
    morning: 'nilesh_mr_conversation',
    noon: 'ishita_mr_conversational',
    phrases: 'neha_mr_narration',
    aunty: 'rupali_mr_stories',
  },
  gu: {
    morning: 'bhavik_gu_conversation',
    noon: 'pooja_gu_customer',
    phrases: 'pooja_gu_conversational',
    aunty: 'pooja_gu_conversational',
  },
  pa: {
    morning: 'anand_pa_conversation',
    noon: 'harpreet_pa_narration',
    phrases: 'harpreet_pa_narration',
    aunty: 'harpreet_pa_narration',
  },
  od: {
    morning: 'ashis_or_customer',
    noon: 'ipsita_or_customer',
    phrases: 'snigdha_or_customer',
    aunty: 'subhashree_or_customer',
  },
}

export const sellerVoice = (lang: Lang, role: StallId | 'phrases') => VOICES[lang][role]
/** Manju sells at closing time too. The afternoon's customer is his rival bidder, and has the voice that teaches phrases. */
export function clipVoice(lang: Lang, clip: string) {
  if (clip.includes('/rival_bids') || clip.includes('/afternoon/')) return sellerVoice(lang, 'phrases')
  return sellerVoice(lang, clip.includes('/noon/') ? 'noon' : 'morning')
}
export const auntyVoice = (lang: Lang) => VOICES[lang].aunty
/** The whisper takes the melody out of a voice. It sounded robotic in Hindi, so only the Kannada lines still have it. */
export const auntyWhispers = (lang: Lang) => lang === 'kn'
