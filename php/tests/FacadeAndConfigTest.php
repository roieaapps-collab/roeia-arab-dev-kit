<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Tests;

use Illuminate\Support\ServiceProvider;
use Roeia\ArabDevKit\ArabDevKit as Kit;
use Roeia\ArabDevKit\Laravel\ArabDevKitServiceProvider;
use Roeia\ArabDevKit\Laravel\Facades\ArabDevKit;

/**
 * Proves the Facade resolves/proxies and the config is merged + publishable.
 */
class FacadeAndConfigTest extends TestCase
{
    public function test_facade_resolves_to_kit_instance(): void
    {
        $this->assertInstanceOf(Kit::class, ArabDevKit::getFacadeRoot());
    }

    public function test_facade_proxies_validators(): void
    {
        $this->assertTrue(ArabDevKit::isSaudiPhone('0512345678'));
        $this->assertFalse(ArabDevKit::isSaudiPhone('0412345678'));
        $this->assertTrue(ArabDevKit::isEgyptPhone('01012345678'));
        $this->assertSame(
            ['valid' => true, 'country' => 'SA', 'e164' => '+966512345678', 'local' => '0512345678'],
            ArabDevKit::validateArabPhone('0512345678')
        );
    }

    public function test_facade_proxies_parsers_with_camel_case_keys(): void
    {
        $parsed = ArabDevKit::parseEgyptNationalID('29005150112315');

        $this->assertTrue($parsed['valid']);
        $this->assertSame('1990-05-15', $parsed['birthDate']);
        $this->assertSame('01', $parsed['governorateCode']);
        $this->assertSame('القاهرة', $parsed['governorate']);
        $this->assertSame('male', $parsed['gender']);
    }

    public function test_facade_proxies_formatters_and_tafqeet(): void
    {
        $this->assertSame('1,234.50 ر.س', ArabDevKit::formatCurrency(1234.5));
        $this->assertSame(
            'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وخمسون هللة لا غير',
            ArabDevKit::tafqeet(1234.5)
        );
        $this->assertSame('1 رمضان 1445 هـ', ArabDevKit::gregorianToHijri('2024-03-11')['formatted']);
    }

    public function test_facade_proxies_data_accessors(): void
    {
        $this->assertCount(18, ArabDevKit::arabCountries());
        $this->assertCount(12, ArabDevKit::hijriMonths());
    }

    public function test_config_defaults_are_merged(): void
    {
        $this->assertSame('SAR', config('arab-dev-kit.default_currency'));
        $this->assertSame('western', config('arab-dev-kit.default_digits'));
    }

    public function test_config_is_publishable(): void
    {
        $paths = ServiceProvider::pathsToPublish(ArabDevKitServiceProvider::class, 'arab-dev-kit-config');

        $this->assertNotEmpty($paths);
        foreach ($paths as $source => $destination) {
            $this->assertFileExists($source);
            $this->assertStringEndsWith('arab-dev-kit.php', $destination);
            $config = require $source;
            $this->assertSame('SAR', $config['default_currency']);
            $this->assertSame('western', $config['default_digits']);
        }
    }
}
