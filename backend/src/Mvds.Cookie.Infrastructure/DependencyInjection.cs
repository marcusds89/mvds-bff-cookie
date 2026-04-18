using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Mvds.Cookie.Infrastructure.Persistence;

namespace Mvds.Cookie.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddDbContext<CookieDbContext>(options =>
            options
                .UseNpgsql(configuration.GetConnectionString("Cookie"))
                .UseSnakeCaseNamingConvention());

        return services;
    }
}
