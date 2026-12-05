<?php

declare(strict_types=1);

namespace Roeia\ArabDevKit\Tests;

use Orchestra\Testbench\TestCase as OrchestraTestCase;
use Roeia\ArabDevKit\Laravel\ArabDevKitServiceProvider;
use Roeia\ArabDevKit\Laravel\Facades\ArabDevKit;

abstract class TestCase extends OrchestraTestCase
{
    /** @return array<int, class-string> */
    protected function getPackageProviders($app): array
    {
        return [ArabDevKitServiceProvider::class];
    }

    /** @return array<string, class-string> */
    protected function getPackageAliases($app): array
    {
        return ['ArabDevKit' => ArabDevKit::class];
    }

    /**
     * Loads the shared parity vectors (test/vectors.json at repo root).
     *
     * @return array<string, mixed>
     */
    protected static function vectors(): array
    {
        $path = __DIR__ . '/../../test/vectors.json';

        return json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
    }
}
