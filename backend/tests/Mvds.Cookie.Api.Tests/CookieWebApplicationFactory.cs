using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Mvds.Cookie.Infrastructure.Persistence;
using Testcontainers.PostgreSql;

namespace Mvds.Cookie.Api.Tests;

public sealed class CookieWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:17-alpine")
        .Build();

    public Task InitializeAsync() => _postgres.StartAsync();

    public new Task DisposeAsync() => _postgres.DisposeAsync().AsTask();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            // Remove the existing DbContext registration
            var descriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<CookieDbContext>));

            if (descriptor is not null)
            {
                services.Remove(descriptor);
            }

            // Register DbContext with Testcontainers connection string
            services.AddDbContext<CookieDbContext>(options =>
                options
                    .UseNpgsql(_postgres.GetConnectionString())
                    .UseSnakeCaseNamingConvention());
        });

        // Disable HTTPS redirection in tests
        builder.UseSetting("ASPNETCORE_ENVIRONMENT", "Development");

        // Override Keycloak authority to avoid calling real Keycloak in tests
        builder.UseSetting("Authentication:Authority", "https://localhost:9999/realms/test");
    }
}
