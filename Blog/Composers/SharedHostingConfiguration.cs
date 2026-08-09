using Microsoft.AspNetCore.DataProtection.AuthenticatedEncryption.ConfigurationModel;
using Microsoft.AspNetCore.DataProtection.AuthenticatedEncryption;
using Microsoft.AspNetCore.DataProtection;
using Umbraco.Cms.Core.Composing;

namespace Blog.Composers;

/// <summary>
/// this would be loaded via assembly exploration feature
/// </summary>
public class SharedHostingConfiguration : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        // Docker: KEYS_PATH=/keys (set via compose, mounted volume)
        // Host:   falls back to <app-dir>/App_Data/keys (writable, local)
        var keysPath = Environment.GetEnvironmentVariable("KEYS_PATH")
                       ?? Path.Combine(AppContext.BaseDirectory, "App_Data", "keys");

        builder.Services
            .AddDataProtection()
            .PersistKeysToFileSystem(new DirectoryInfo(keysPath))
            .UseCryptographicAlgorithms(new AuthenticatedEncryptorConfiguration
            {
                EncryptionAlgorithm = EncryptionAlgorithm.AES_256_CBC,
                ValidationAlgorithm = ValidationAlgorithm.HMACSHA256,
            });
    }
}