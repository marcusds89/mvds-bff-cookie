using System.Net;
using System.Text.Json;
using FluentAssertions;

namespace Mvds.Cookie.Api.Tests;

[Trait("Category", "Integration")]
public sealed class HealthCheckTests : IClassFixture<CookieWebApplicationFactory>
{
    private readonly HttpClient _client;

    public HealthCheckTests(CookieWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Get_health_returns_200_with_healthy_status()
    {
        var response = await _client.GetAsync("/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var content = await response.Content.ReadAsStringAsync();
        using var document = JsonDocument.Parse(content);
        var status = document.RootElement.GetProperty("status").GetString();

        status.Should().Be("healthy");
    }
}
