using Task4.Models;

namespace Task4.Services;

public sealed class RulesBuilder
{
    private readonly OutcomeEvaluator _evaluator;

    public RulesBuilder(OutcomeEvaluator evaluator)
    {
        _evaluator = evaluator;
    }

    public IReadOnlyList<MoveRule> Build(IReadOnlyList<string> moves)
    {
        var n = moves.Count;
        var rules = new List<MoveRule>(n);

        for (var i = 0; i < n; i++)
        {
            var beats = new List<string>((n - 1) / 2);
            var losesTo = new List<string>((n - 1) / 2);

            for (var offset = 1; offset < n; offset++)
            {
                var j = (i + offset) % n;
                var outcome = _evaluator.Evaluate(i, j, n);
                if (outcome == GameOutcome.Win)
                {
                    beats.Add(moves[j]);
                }
                else if (outcome == GameOutcome.Lose)
                {
                    losesTo.Add(moves[j]);
                }
            }

            rules.Add(new MoveRule(moves[i], i, beats, losesTo));
        }

        return rules;
    }
}
