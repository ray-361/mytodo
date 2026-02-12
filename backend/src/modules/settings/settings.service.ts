import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from '../../entities/setting.entity';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
  ) {}

  async findAll(): Promise<Record<string, string>> {
    const settings = await this.settingRepository.find();
    return settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value || '';
      return acc;
    }, {} as Record<string, string>);
  }

  async findOne(key: string): Promise<Setting> {
    const setting = await this.settingRepository.findOne({ where: { key } });
    if (!setting) {
      throw new NotFoundException(`设置项 ${key} 不存在`);
    }
    return setting;
  }

  async update(key: string, updateSettingDto: UpdateSettingDto): Promise<Setting> {
    const setting = await this.findOne(key);
    Object.assign(setting, updateSettingDto);
    return this.settingRepository.save(setting);
  }

  async updateBatch(settings: Record<string, string>): Promise<Setting[]> {
    const updatedSettings: Setting[] = [];
    
    for (const [key, value] of Object.entries(settings)) {
      try {
        const setting = await this.findOne(key);
        setting.value = value;
        updatedSettings.push(await this.settingRepository.save(setting));
      } catch (error) {
        // 跳过不存在的设置项
        if (error instanceof NotFoundException) {
          continue;
        }
        throw error;
      }
    }
    
    return updatedSettings;
  }

  async getValue(key: string, defaultValue?: string): Promise<string | undefined> {
    try {
      const setting = await this.findOne(key);
      return setting.value || defaultValue;
    } catch {
      return defaultValue;
    }
  }
}
