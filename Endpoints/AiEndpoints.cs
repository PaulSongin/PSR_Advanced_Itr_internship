using Task4.Models;
using Task4.Services;

namespace Task4.Endpoints;

public static class AiEndpoints
{
    private const int MaxQuestionLength = 500;

    public static IEndpointRouteBuilder MapAiEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/ai/status", (GeminiHelpService ai) =>
            Results.Ok(new { configured = ai.IsConfigured, model = ai.ModelName }));

        app.MapPost("/api/ai/ask", async (
            AiAskRequest? request,
            MoveValidator validator,
            GeminiHelpService ai,
            CancellationToken ct) =>
        {
            var question = request?.Question?.Trim() ?? string.Empty;
            if (string.IsNullOrEmpty(question))
            {
                return Results.BadRequest(new ApiError("Question cannot be empty."));
            }

            if (question.Length > MaxQuestionLength)
            {
                return Results.BadRequest(new ApiError($"Question must be {MaxQuestionLength} characters or fewer."));
            }

            var rawMoves = request?.Moves ?? MoveValidator.DefaultMoves;
            var (isValid, normalized, error) = validator.ValidateAndNormalize(rawMoves);
            if (!isValid)
            {
                return Results.BadRequest(new ApiError(error!));
            }

            var (success, statusCode, response, aiError) = await ai.AskAsync(question, normalized, ct);
            if (!success)
            {
                return Results.Json(new ApiError(aiError!), statusCode: statusCode);
            }

            return Results.Ok(response);
        });

        return app;
    }
}
