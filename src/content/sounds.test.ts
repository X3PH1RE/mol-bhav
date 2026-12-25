import { describe, expect, test } from 'vitest'
import type { Lang } from '@/voice/lang'
import { soundsLike } from './sounds'

const spelled = (devanagari: string, to: Lang) => soundsLike({ devanagari, latin: 'latin' }, to)

describe('how a phrase sounds, in the letters the reader knows', () => {
  test('English readers get the Latin spelling', () => expect(spelled('ऊटा', 'en')).toBe('latin'))
  test.each<[string, string, Lang, string]>([
    ['Hindi has no short e or o', 'कॊञ्चॆम्', 'hi', 'कोंचेम'],
    ['Hindi drops the vowel at the end by itself', 'थोड़ा कम् कीजिये', 'hi', 'थोड़ा कम कीजिये'],
    ['Marathi has no dotted letters', 'ज़्यादा', 'mr', 'ज्यादा'],
    ['Kannada keeps short vowels', 'रॊम्ब अदिगम्', 'kn', 'ರೊಂಬ ಅದಿಗಮ್'],
    ['Telugu has no dotted letters', 'थोड़ा', 'te', 'థోడా'],
    ['Tamil has one letter for k and g', 'अदिगम्', 'ta', 'அதிகம்'],
    ['Tamil n inside a word', 'नेनु', 'ta', 'நேனு'],
    ['Tamil n before t', 'करन्तु', 'ta', 'கரந்து'],
    ['Malayalam has its own final letters', 'नान् काल्', 'ml', 'നാൻ കാൽ'],
    ['Bengali y', 'भोजनम् अयिन्दा?', 'bn', 'ভোজনম অয়িন্দা?'],
    ['Bengali y at the start', 'ये', 'bn', 'ইয়ে'],
    ['Gujarati has no short vowels or dots', 'ऎक्कुव फ़ल्', 'gu', 'એક્કુવ ફલ'],
    ['Punjabi doubles with an addak', 'तक्क् चल्लेगा', 'pa', 'ਤੱਕ ਚੱਲੇਗਾ'],
    ['Punjabi writes nasals above the line', 'कॊञ्चॆम्', 'pa', 'ਕੋਂਚੇਮ'],
    ['Odia speaks the last vowel unless told not to', 'कम् आसे', 'od', 'କମ୍ ଆସେ'],
    ['Odia y', 'अयिन्दा', 'od', 'ଅୟିନ୍ଦା'],
    ['Kannada writes the o of tomorrow as aa', 'टुमॉरो', 'kn', 'ಟುಮಾರೋ'],
    ['Gujarati has a sign for it', 'टुमॉरो', 'gu', 'ટુમૉરો'],
    ['Tamil doubles a hard sound so it is not read as a soft one', 'ऊटा रेपटि', 'ta', 'ஊட்டா ரேப்பட்டி'],
    ['but not at the start or where it is already joined', 'कम् आय्ता साप्टी', 'ta', 'கம் ஆய்தா ஸாப்டீ'],
    ['Malayalam m at the end', 'कम्', 'ml', 'കം'],
    ['Malayalam r and l before another letter', 'बर्ती चाल्शे कल्ला', 'ml', 'ബർതീ ചാൽശേ കല്ലാ'],
    ['Bengali ai is two sounds', 'है', 'bn', 'হাই'],
    ['Odia ai is two sounds', 'है', 'od', 'ହାଇ'],
    ['Bengali has one l', 'नाळे', 'bn', 'নালে'],
    ['a doubled last letter is only for Punjabi', 'कल्ल् तक्क्', 'te', 'కల్ తక్'],
    ['Bengali needs no sign for it', 'टुमॉरो', 'bn', 'টুমরো'],
    ['the Tamil and Malayalam zh', 'कऴि', 'kn', 'ಕಳಿ'],
    ['the zh for a Tamil reader', 'कऴि', 'ta', 'கழி'],
  ])('%s', (_, devanagari, to, expected) => expect(spelled(devanagari, to)).toBe(expected.normalize('NFC')))
})
