using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Task4.Models;

namespace Task4.Services;

public sealed class GeminiHelpService
{
    private const string EndpointUrl = "https://generativelanguage.googleapis.com/v1beta/interactions";
    private const string ApiRevision = "2026-05-20";
    private const string DefaultModel = "gemini-4-hydrogen";

    private static readonly string[] FallbackModels =
    [
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite"
    ];

    private readonly IHttpClientFactory _httpClientFactory;
    private readonly AiPromptBuilder _promptBuilder;
    private readonly string? _apiKey;
    private readonly string[] _candidateModels;

    public string ModelName { get; }
    public bool IsConfigured => !string.IsNullOrWhiteSpace(_apiKey);

    public GeminiHelpService(IHttpClientFactory httpClientFactory, AiPromptBuilder promptBuilder)
    {
        _httpClientFactory = httpClientFactory;
        _promptBuilder = promptBuilder;
        _apiKey = Environment.GetEnvironmentVariable("GEMINI_API_KEY")?.Trim();

        var envModel = Environment.GetEnvironmentVariable("GEMINI_MODEL")?.Trim();
        ModelName = string.IsNullOrWhiteSpace(envModel) ? DefaultModel : envModel;

        _candidateModels = new[] { ModelName }
            .Concat(FallbackModels)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();
    }

    public async Task<(bool Success, int StatusCode, AiAskResponse? Response, string? Error)> AskAsync(
        string question,
        IReadOnlyList<string> normalizedMoves,
        CancellationToken ct)
    {
        if (!IsConfigured)
        {
            return (false, StatusCodes.Status503ServiceUnavailable, null,
                "AI bot is not configured yet. Set GEMINI_API_KEY on the server.");
        }

        var systemInstruction = _promptBuilder.BuildSystemInstruction(normalizedMoves);
        var client = _httpClientFactory.CreateClient();
        client.Timeout = TimeSpan.FromSeconds(20);

        string? lastError = null;
        int lastStatus = StatusCodes.Status502BadGateway;

        foreach (var candidateModel in _candidateModels)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, EndpointUrl);
            request.Headers.Add("x-goog-api-key", _apiKey);
            request.Headers.Add("Api-Revision", ApiRevision);
            request.Content = JsonContent.Create(new
            {
                model = candidateModel,
                system_instruction = systemInstruction,
                input = question,
                generation_config = new { max_output_tokens = 400 }
            });

            try
            {
                using var response = await client.SendAsync(request, ct);
                var body = await response.Content.ReadAsStringAsync(ct);

                if (!response.IsSuccessStatusCode)
                {
                    var detail = TryExtractErrorMessage(body);
                    lastStatus = (int)response.StatusCode;
                    lastError = string.IsNullOrWhiteSpace(detail)
                        ? $"Gemini API returned HTTP {lastStatus} ({candidateModel})."
                        : $"Gemini API HTTP {lastStatus} ({candidateModel}): {detail}";

                    if (response.StatusCode is HttpStatusCode.ServiceUnavailable or HttpStatusCode.TooManyRequests)
                    {
                        continue;
                    }

                    return (false, StatusCodes.Status502BadGateway, null, lastError);
                }

                var answer = ExtractText(body);
                if (string.IsNullOrWhiteSpace(answer))
                {
                    return (false, StatusCodes.Status502BadGateway, null,
                        "AI returned an empty response. Please try rephrasing your question.");
                }

                return (true, StatusCodes.Status200OK, new AiAskResponse(answer, candidateModel), null);
            }
            catch (TaskCanceledException) when (!ct.IsCancellationRequested)
            {
                lastStatus = StatusCodes.Status504GatewayTimeout;
                lastError = $"AI request timed out on {candidateModel}.";
            }
            catch (HttpRequestException)
            {
                return (false, StatusCodes.Status502BadGateway, null, "Could not reach Gemini API from the server.");
            }
        }

        var returnStatus = lastStatus == StatusCodes.Status504GatewayTimeout
            ? StatusCodes.Status504GatewayTimeout
            : StatusCodes.Status503ServiceUnavailable;

        return (false, returnStatus, null, lastError ?? "All Gemini models are currently busy. Please try again.");
    }

    private static string? TryExtractErrorMessage(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.TryGetProperty("error", out var err)
                && err.TryGetProperty("message", out var msg)
                && msg.ValueKind == JsonValueKind.String)
            {
                return msg.GetString()?.Trim();
            }
        }
        catch (JsonException)
        {
        }

        return null;
    }

    private static string ExtractText(string json)
    {
        using var doc = JsonDocument.Parse(json);
        if (!doc.RootElement.TryGetProperty("steps", out var steps) || steps.ValueKind != JsonValueKind.Array)
        {
            return string.Empty;
        }

        var parts = new List<string>();
        foreach (var step in steps.EnumerateArray())
        {
            if (!step.TryGetProperty("type", out var typeEl) || typeEl.GetString() != "model_output")
            {
                continue;
            }

            if (!step.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Array)
            {
                continue;
            }

            foreach (var item in content.EnumerateArray())
            {
                if (item.TryGetProperty("type", out var itemType) && itemType.GetString() == "text"
                    && item.TryGetProperty("text", out var textEl) && textEl.ValueKind == JsonValueKind.String)
                {
                    var text = textEl.GetString();
                    if (!string.IsNullOrWhiteSpace(text))
                    {
                        parts.Add(text);
                    }
                }
            }
        }

        return string.Join("\n", parts).Trim();
    }
}
