using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Mvds.Cookie.Infrastructure.Persistence;
using Testcontainers.PostgreSql;

namespace Mvds.Cookie.Infrastructure.Tests.Persistence;

[Trait("Category", "Integration")]
public sealed class CookieDbContextTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:17-alpine")
        .Build();

    public Task InitializeAsync() => _postgres.StartAsync();

    public Task DisposeAsync() => _postgres.DisposeAsync().AsTask();

    [Fact]
    public async Task Can_connect_to_postgres()
    {
        await using var context = CreateContext();

        var canConnect = await context.Database.CanConnectAsync();

        canConnect.Should().BeTrue();
    }

    private CookieDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<CookieDbContext>()
            .UseNpgsql(_postgres.GetConnectionString())
            .UseSnakeCaseNamingConvention()
            .Options;

        return new CookieDbContext(options);
    }
}
