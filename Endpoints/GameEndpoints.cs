using Task4.Models;
using Task4.Services;

namespace Task4.Endpoints;

public static class GameEndpoints
{
    public static IEndpointRouteBuilder MapGameEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/game/defaults", () => Results.Ok(new { moves = MoveValidator.DefaultMoves }));

        app.MapPost("/api/game/start", (StartRoundRequest? request, MoveValidator validator, RoundService rounds) =>
        {
            var rawMoves = request?.Moves ?? MoveValidator.DefaultMoves;
            var (isValid, normalized, error) = validator.ValidateAndNormalize(rawMoves);
            if (!isValid)
            {
                return Results.BadRequest(new ApiError(error!));
            }

            return Results.Ok(rounds.StartRound(normalized));
        });

        app.MapPost("/api/game/play", (PlayRoundRequest? request, RoundService rounds) =>
        {
            if (request is null || string.IsNullOrWhiteSpace(request.RoundToken))
            {
                return Results.BadRequest(new ApiError("Round token is required."));
            }

            var (success, response, error) = rounds.PlayRound(request.RoundToken, request.PlayerMoveIndex);
            if (!success)
            {
                return Results.BadRequest(new ApiError(error!));
            }

            return Results.Ok(response);
        });

        app.MapPost("/api/game/rules", (RulesRequest? request, MoveValidator validator, RulesBuilder rulesBuilder) =>
        {
            var rawMoves = request?.Moves ?? MoveValidator.DefaultMoves;
            var (isValid, normalized, error) = validator.ValidateAndNormalize(rawMoves);
            if (!isValid)
            {
                return Results.BadRequest(new ApiError(error!));
            }

            var rules = rulesBuilder.Build(normalized);
            return Results.Ok(new RulesResponse(normalized, (normalized.Length - 1) / 2, rules));
        });

        app.MapPost("/api/game/random-name", (RandomNameRequest? request, MoveNameGenerator generator) =>
        {
            var names = generator.GenerateNames(request?.Exclude, request?.Count ?? 1);
            return Results.Ok(new RandomNameResponse(names));
        });

        return app;
    }
}
