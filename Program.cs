using Task4.Endpoints;
using Task4.Services;

var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddHttpClient();
builder.Services.AddSingleton<MoveValidator>();
builder.Services.AddSingleton<OutcomeEvaluator>();
builder.Services.AddSingleton<RulesBuilder>();
builder.Services.AddSingleton<HmacGenerator>();
builder.Services.AddSingleton<TokenCipher>();
builder.Services.AddSingleton<SpentRoundStore>();
builder.Services.AddSingleton<RoundService>();
builder.Services.AddSingleton<MoveNameGenerator>();
builder.Services.AddSingleton<AiPromptBuilder>();
builder.Services.AddSingleton<GeminiHelpService>();

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapHealthEndpoints();
app.MapGameEndpoints();
app.MapAiEndpoints();

app.Run();
