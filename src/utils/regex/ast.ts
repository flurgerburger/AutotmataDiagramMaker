export type RegexNode =
  | { type: 'empty' }
  | { type: 'epsilon' }
  | { type: 'literal'; char: string }
  | { type: 'concat'; left: RegexNode; right: RegexNode }
  | { type: 'union'; left: RegexNode; right: RegexNode }
  | { type: 'star'; child: RegexNode }
  | { type: 'plus'; child: RegexNode }
  | { type: 'optional'; child: RegexNode };
